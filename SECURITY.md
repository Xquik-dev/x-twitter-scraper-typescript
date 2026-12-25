# Security policy

## Supported versions

Security fixes target the latest published release.

## Report a vulnerability

Use [GitHub private vulnerability reporting](https://github.com/Xquik-dev/x-twitter-scraper-typescript/security/advisories/new).

Email [support@xquik.com](mailto:support@xquik.com) with the subject `Security report` when private reporting is unavailable.

Never post exploit details through public channels.

Never post credentials, cookies, webhook secrets, or personal data.

Maintainers acknowledge reports within 3 business days.

Maintainers validate and classify reports within 14 days.

Maintainers fix confirmed public vulnerabilities within 60 days.

Critical vulnerabilities receive immediate priority.

Maintainers coordinate disclosure timing with the reporter.

Confirmed reports are credited on the [security acknowledgments](https://xquik.com/en/security-acknowledgments) page unless the reporter requests anonymity.

## Security boundary

This package includes the TypeScript SDK and bundled agent Skills.

The SDK constructs HTTPS requests and parses remote responses.

It handles API keys, OAuth bearer tokens, uploads, retries, and response streams.

The default service endpoint uses HTTPS.

Use custom endpoints only for isolated tests or compatible services.

The SDK trusts the host runtime's TLS and cryptographic implementations.

The SDK does not operate X accounts or store credentials remotely.

Xquik services enforce server-side authorization and write confirmations.

## Threat model

Protected assets include credentials, request bodies, response data, and package integrity.

These threats are in scope.

- Credentials exposed through logs, source files, URLs, or untrusted endpoints.
- Malicious responses exploiting parsing, streaming, upload, or retry behavior.
- Dependency or release-process compromise.
- SDK changes that weaken validation or security behavior.
- Unreviewed write actions causing unintended external changes.

These mitigations are required.

- Keep credentials in secret stores or environment variables.
- Use the default HTTPS endpoint outside isolated tests.
- Review custom endpoints before sending credentials.
- Validate untrusted response data before privileged use.
- Confirm account, payload, and audience before write actions.
- Pin production dependencies and development tools.
- Run coverage, CodeQL, audits, and reproducibility checks.
- Publish only through `bin/release-local` after every local check passes.

Each GitHub release after 0.22.0 carries `<archive>.intoto.jsonl`, an SLSA provenance statement.
It is signed with the key in `cosign.pub`.
Check a downloaded archive with this command.

```sh
cosign verify-blob-attestation --key cosign.pub --type slsaprovenance1 \
  --bundle x-twitter-scraper-<version>.tgz.intoto.jsonl x-twitter-scraper-<version>.tgz
```

## Response process

Keep exploit details inside GitHub's private vulnerability process.

Add regression tests for every corrected vulnerability.

Publish a fixed release before public technical disclosure.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
