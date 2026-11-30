// SPDX-FileCopyrightText: 2026 Xquik contributors
//
// SPDX-License-Identifier: Apache-2.0

const fs = require('fs');
const path = require('path');
const childProcess = require('child_process');
const json = require('./json.cjs');

const asObject = json.asObject;
const isJsonValue = json.isJsonValue;
const parseJson = json.parseJson;

const MAX_EXCEPTION_DAYS = 14;
const DAY_MS = 86_400_000;
const SEVERITIES = ['info', 'low', 'moderate', 'high', 'critical'];

/** @type {(value: import('./types').JsonValue | undefined) => string | undefined} */
const asText = (value) => (typeof value === 'string' && value !== '' ? value : undefined);

/** @type {(key: string, value: import('./types').JsonValue | undefined) => { advisory: import('./types').AuditAdvisory } | { problem: string }} */
const readAdvisory = (key, value) => {
  const advisory = asObject(value);
  const id = asText(advisory?.['github_advisory_id']);
  const name = asText(advisory?.['module_name']);
  const severity = asText(advisory?.['severity']);
  const patched = advisory?.['patched_versions'];
  if (
    id === undefined ||
    name === undefined ||
    severity === undefined ||
    (typeof patched !== 'string' && patched !== null)
  )
    return { problem: `advisory ${key} lacks its GHSA ID, package, severity or patched versions` };
  const findings = advisory?.['findings'];
  const versions =
    Array.isArray(findings) ? findings.map((finding) => asText(asObject(finding)?.['version'])) : [];
  const read = versions.filter((version) => version !== undefined);
  if (read.length === 0 || read.length !== versions.length)
    return { problem: `advisory ${key} lists no finding with a version` };
  return { advisory: { id, name, severity, patched, versions: read } };
};

/** @type {(value: import('./types').JsonValue | undefined) => string} */
const shown = (value) =>
  typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);

/** @type {(advisories: import('./types').AuditAdvisory[], advisoriesBySeverity: import('./types').JsonObject) => string[]} */
const advisoryCountProblems = (advisories, advisoriesBySeverity) => {
  /** @type {Map<string, number>} */
  const held = new Map();
  for (const advisory of advisories) held.set(advisory.severity, (held.get(advisory.severity) ?? 0) + 1);
  return [...new Set([...SEVERITIES, ...Object.keys(advisoriesBySeverity), ...held.keys()])]
    .filter((severity) => advisoriesBySeverity[severity] !== (held.get(severity) ?? 0))
    .map(
      (severity) =>
        `metadata.vulnerabilities.${severity} counts ${shown(advisoriesBySeverity[severity])} advisories & the report holds ${String(held.get(severity) ?? 0)}`,
    );
};

/** @type {(report: unknown) => import('./types').AuditRead} */
const readReport = (report) => {
  const object = isJsonValue(report) ? asObject(report) : undefined;
  const advisories = asObject(object?.['advisories']);
  const vulnerabilities = asObject(asObject(object?.['metadata'])?.['vulnerabilities']);
  if (advisories === undefined || vulnerabilities === undefined)
    return { findings: [], problems: ["it isn't an object with advisories & metadata.vulnerabilities"] };
  const reads = Object.entries(advisories).map(([key, value]) => readAdvisory(key, value));
  const problems = reads.flatMap((read) => ('problem' in read ? [read.problem] : []));
  if (problems.length > 0) return { findings: [], problems };
  const read = reads.flatMap((entry) => ('advisory' in entry ? [entry.advisory] : []));
  return {
    findings: read.flatMap((advisory) =>
      [...new Set(advisory.versions)].map((version) => ({
        fixed: advisory.patched !== null && advisory.patched !== '<0.0.0',
        id: advisory.id,
        name: advisory.name,
        severity: advisory.severity,
        version,
      })),
    ),
    problems: advisoryCountProblems(read, vulnerabilities),
  };
};

/** @type {(finding: import('./types').AuditFinding, exceptions: import('./types').AuditException[], now: number) => import('./types').AuditException | undefined} */
const exceptionFor = (finding, exceptions, now) =>
  exceptions.find(
    (exception) =>
      exception.id === finding.id &&
      exception.package === finding.name &&
      exception.version === finding.version &&
      !finding.fixed &&
      now < Date.parse(exception.expires),
  );

/** @type {(report: unknown, exceptions: import('./types').AuditException[], now: number) => import('./types').AuditVerified} */
const verify = (report, exceptions, now) => {
  const { findings, problems } = readReport(report);
  const unread = problems.map((problem) => ({
    failed: true,
    line: `The audit report fails, since ${problem}.`,
  }));
  const lines = [
    ...unread,
    ...findings.map((finding) => {
      const named = `${finding.id} (${finding.severity}) on ${finding.name} ${finding.version}`;
      const exception = exceptionFor(finding, exceptions, now);
      return exception === undefined ?
          { failed: true, line: `${named} fails. Upgrade, override or replace that package.` }
        : {
            failed: false,
            line: `${named} passes until ${exception.expires} or its first fixed release, since ${exception.patch} applies ${exception.fix}.`,
          };
    }),
  ];
  return { failures: lines.filter(({ failed }) => failed).length, lines: lines.map(({ line }) => line) };
};

/** @type {(value: import('./types').JsonValue) => import('./types').AuditException[]} */
const readExceptions = (value) => {
  const list = asObject(value)?.['exceptions'];
  if (!Array.isArray(list)) throw new Error('audit-exceptions.json has no exceptions list.');
  return list.map((entry, index) => {
    const exception = asObject(entry);
    /** @type {(name: string) => string} */
    const field = (name) => {
      const text = asText(exception?.[name]);
      if (text === undefined)
        throw new Error(`Exception ${String(index + 1)} in audit-exceptions.json has no ${name}.`);
      return text;
    };
    return {
      added: field('added'),
      expires: field('expires'),
      exposure: field('exposure'),
      fix: field('fix'),
      id: field('id'),
      package: field('package'),
      patch: field('patch'),
      version: field('version'),
    };
  });
};

const main = () => {
  const root = path.join(__dirname, '..', '..');
  const exceptions = readExceptions(
    parseJson(fs.readFileSync(path.join(root, 'audit-exceptions.json'), 'utf8')),
  );
  const audit = childProcess.spawnSync('pnpm', ['audit', '--json'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (audit.status !== 0 && audit.status !== 1) {
    process.stderr.write(`pnpm audit exited ${String(audit.status)}. ${audit.stderr}\n`);
    process.exitCode = 1;
    return;
  }
  const result = verify(parseJson(audit.stdout), exceptions, Date.now());
  for (const line of result.lines) process.stdout.write(`${line}\n`);
  process.stdout.write(
    result.failures === 0 ?
      `Dependency audit passed with ${String(result.lines.length)} reviewed exception${result.lines.length === 1 ? '' : 's'}.\n`
    : `Dependency audit failed on ${String(result.failures)} line${result.failures === 1 ? '' : 's'} above.\n`,
  );
  process.exitCode = result.failures === 0 ? 0 : 1;
};

if (require.main === module) main();

module.exports = { DAY_MS, MAX_EXCEPTION_DAYS, exceptionFor, readExceptions, verify };
