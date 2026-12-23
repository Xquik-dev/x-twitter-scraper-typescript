## Set up the environment

This repository uses [`pnpm`](https://pnpm.io/).
Other package managers may work but are not officially supported for development.
The `packageManager` field in `package.json` pins the pnpm version, and pnpm 11.28.4 or newer switches to it on its own.
Older pnpm releases fail to start pnpm 12 on macOS and Windows, so upgrade pnpm first.

Install dependencies and build `dist/`.

```sh
pnpm install
pnpm build
```

The build and the type checks use TypeScript 7.
`pnpm build` compiles once for CommonJS and once for ES modules with `scripts/utils/compile-formats.cjs`.
TypeScript 7 has no compiler API yet.
ESLint and ts-node load the TypeScript 6.0 API from the `typescript` alias, as the TypeScript 7 release notes recommend.

## Contribution requirements

Follow the shared [Xquik contribution policy](https://github.com/Xquik-dev/.github/blob/main/CONTRIBUTING.md).

## Change the SDK by hand

Maintainers write and review every file in this repository by hand.
No code generator runs.

When the API changes, the [API coverage](#api-coverage) and [API fields](#api-fields) checks fail.
Each failure names the operation or field that the SDK lacks.
Add each one in the style of the code around it.

1. Add the method to its resource class in `src/resources`.
2. Add its params and response types beside the method, or in `src/resources/shared.ts` when several resources return the type.
3. Export the types from the resource's `index.ts`, its parent resource, and the `XTwitterScraper` namespace in `src/client.ts`.
4. List the method and its types in `api.md`.
5. Add tests in `tests/api-resources`, or in `tests` when they cover several resources.
6. Add a line to the `Unreleased` section of `CHANGELOG.md`.

Keep every change additive.
Never remove or rename a public method, parameter, type, field, or the `x-twitter-scraper` package.
To rename something, add the new name beside the old one and keep the old one working.

Each request sends `X-Xquik-SDK: js`, which Xquik reads to count SDK requests.
Keep the other headers that `getPlatformHeaders` in `src/internal/detect-platform.ts` sets, since changing them changes every request the SDK sends.

Follow [Publish releases](#publish-releases) to publish with GitHub Actions or a local machine.

## Add examples

Add each example as a script in `examples/`.
`tests/examples.test.ts` runs every example with `pnpm tsn -T` and fails when one writes to stderr or exits with an error.

```ts
// add an example to examples/<your-example>.ts

#!/usr/bin/env -S npm run tsn -T
…
```

```sh
chmod +x examples/<your-example>.ts
# Run the example against your API.
pnpm tsn -T examples/<your-example>.ts
```

## Use the repository from source

Install directly from Git.

```sh
npm install git+ssh://git@github.com:Xquik-dev/x-twitter-scraper-typescript.git
```

Or link a local clone.

```sh
# Clone.
git clone https://www.github.com/Xquik-dev/x-twitter-scraper-typescript
cd x-twitter-scraper-typescript

# Use Yarn.
yarn link
cd ../my-package
yarn link x-twitter-scraper

# Use pnpm.
pnpm link --global
cd ../my-package
pnpm link --global x-twitter-scraper
```

## Run tests

```sh
pnpm run test
```

Tests enforce 90% statement coverage and 80% branch coverage.

Add regression tests for every corrected defect.

Run every repository check before requesting review.

```sh
bin/check-local
```

It first checks that the SDK covers the API, as [API coverage](#api-coverage) describes.
Then it installs dependencies from the lockfile and checks that the SDK's fields match the API, as [API fields](#api-fields) describes.
Next it checks license notices with REUSE.
REUSE runs at a pinned version through `uv`. Install `uv` with `brew install uv`.
It audits dependencies, lints, builds, checks types, checks the reproducible build, and runs tests.
Last, it runs the CodeQL `security-extended` queries for JavaScript and TypeScript.
Any result fails the run, and so does any file that CodeQL cannot parse.
CodeQL is required. Install it with `brew install --cask codeql`.
It stops at the first failure and says what to fix.
When the tree is clean and `HEAD` is pushed, it posts the `xquik-local-checks` commit status.
Pass `--no-status` to skip the status.

When `git config checklocal.runner` names a command, `bin/check-local` runs that command with the checkout path and its own arguments instead.
A maintainer can use it to run the checks on another machine, and `bin/release-local` runs its checks the same way.
Set `CHECK_LOCAL_HERE=1` to run them here anyway.

`pnpm audit` fails the run on any advisory, in a shipped or a development dependency.
Severity never excuses a finding.
Fix a finding by upgrading, overriding or replacing the vulnerable package.

## API coverage

`bin/check-local` starts with `node scripts/utils/check-api-coverage.cjs`.
It compares every operation in the API spec with every request in `src/resources`.

- An operation is its method and its full path, such as `GET /api/v1/x/trends/history`.
  The spec side joins the path of the operation's server with the path key.
  Path parameter names do not matter, so `{id}` matches `${tweetID}`.
- The SDK side joins the path of `DEFAULT_BASE_URL` in `src/client.ts` with each request path.
  Write each request as `this._client.get('/path')` or ``this._client.get(path`/path/${id}`)``.
  The check fails on a request it cannot read and names its file and line.
- The check reads `https://xquik.com/openapi.json` by default.
  Set `XQUIK_OPENAPI_SPEC` to a local file or another URL of a JSON spec to check against it.

```sh
XQUIK_OPENAPI_SPEC=../openapi.json node scripts/utils/check-api-coverage.cjs
```

The check fails when the API has an operation that the SDK neither implements nor excludes.
Add each operation it names to the SDK.
An operation the SDK leaves out on purpose goes in `excluded-operations.json` with a reason.
The file holds a list of groups. Each group has a `reason` and at least 1 operation.
An operation appears at most once in the file.

```json
[
  {
    "reason": "Searches the Xquik docs at https://xquik.com/ask, outside the SDK base URL https://xquik.com/api/v1.",
    "operations": ["GET /ask", "POST /ask"]
  }
]
```

The check also fails when the file lists an operation that the API no longer has or the SDK already implements.
Remove that entry.
An SDK request that the spec lacks passes, such as `GET /api/v1/credits/topup/redirect`, which the public spec hides.

## API fields

`bin/check-local` runs `node scripts/utils/check-api-fields.cjs` after the coverage check and the install, because it needs the TypeScript compiler from the dependencies.
For each operation the SDK implements, it compares the fields of the request and the response with the API spec.
It reads the spec the way the coverage check does, so `XQUIK_OPENAPI_SPEC` works the same.

- The check compares query parameters and the JSON or form body. It skips path parameters.
- It flags missing request headers by name and ignores differences in capitalization.
- The response side holds the JSON body of each 2xx answer.
- The check reads the SDK's types with the TypeScript compiler and the settings in `tsconfig.json`.
  It fails on a type error, and on an operation that is neither excluded nor read from a class method that calls `this._client`.
- It follows `$ref`, `allOf` and arrays.
  It merges `oneOf`, `anyOf` and several 2xx bodies into 1 shape, where a field is required only when every variant requires it.
  A free-form object, a cycle or an untyped value stops the walk.
- A field missing on 1 side counts once, at its top position.
  A field the SDK types as another kind, such as a string for an object, counts as missing.
  An SDK field under an object the spec leaves open is allowed.

Each difference prints on its own line, such as `GET /api/v1/events response missing events[].data.followedAt`.
It names the method, the path, request or response, a kind and the field.
The kinds are `missing` (in the spec, not the SDK), `extra` (in the SDK, not the spec), `enum` (the values differ), `required` and `nullable` (the flag differs).

Fix each field in the SDK.
Never remove or rename a public field or parameter to pass the check.
Keep it, and list the difference in `accepted-field-differences.json` with the reason the SDK keeps it.
The file has the shape of `excluded-operations.json`, with `differences` in place of `operations`.

```json
[
  {
    "reason": "Deprecated alias of minLikes, which the API still reads. The SDK keeps it so calls written for 0.12 still compile.",
    "differences": ["GET /api/v1/x/tweets/search request extra minFaves"]
  }
]
```

The check also fails on an accepted difference it no longer finds. Remove that entry.

## Lint & format

Use [Prettier](https://www.npmjs.com/package/prettier) and
[ESLint](https://www.npmjs.com/package/eslint) for formatting and linting.

Lint with this command.

```sh
pnpm lint
```

Format and fix every lint issue with this command.

```sh
pnpm fix
```

## Publish releases

Push a matching `v<version>` tag on `main` to publish the SDK with npm provenance.
You can also run [Release](.github/workflows/publish-npm.yml) on `main` to run its tests without publishing.
On npm, trust `Xquik-dev/x-twitter-scraper-typescript` and workflow `publish-npm.yml` for `x-twitter-scraper`.
Set the environment to `npm`.
The workflow publishes with npm Trusted Publishing and needs no npm token secret.

### Local releases

To release from a local machine, run this command.

```sh
bin/release-local
```

This command shows what a release would publish, without publishing, tagging or releasing.

```sh
bin/release-local --dry-run
```

It releases only from a clean `main` that matches `origin/main`.
It refuses a version whose `v<version>` tag already exists.
It runs `bin/check-local`, repeats the audit, and builds the package with `bin/prepare-npm-release`.
It publishes the packed archive to npm unless that version is already there.
Before that, it signs an SLSA provenance statement for the archive with `cosign attest-blob` and checks it with the committed `cosign.pub`.
It reads the npm token from the macOS Keychain and never writes it to a lasting file.
Set `NPM_KEYCHAIN_SERVICE` and `NPM_KEYCHAIN_ACCOUNT` to the Keychain item that holds the token.
Set `COSIGN_PRIVATE_KEY` to the release signing key and `COSIGN_PASSWORD` to its password.
The script stops with 1 line when any of these is unset. A dry run needs none of them.
`COSIGN_PRIVATE_KEY` takes the key's PEM text. A Keychain item holds it base64-encoded, so decode it with `base64 -d` as below.

```sh
COSIGN_PRIVATE_KEY="$(security find-generic-password -s <service> -a <account> -w | base64 -d)"
```

The script hands the key and its password only to `cosign attest-blob`, and no other step sees them.
When npm asks for 2FA approval, it prints npm's approval URL and waits, with or without a terminal.
Then it pushes the annotated tag and uploads the archive and its `<archive>.intoto.jsonl` provenance to a draft GitHub release with the `CHANGELOG.md` section.
It publishes the release only after `cosign.pub` verifies the draft's copies, and it leaves the release a draft when signing, uploading or verifying fails.

Xquik is an independent third-party service. Not affiliated with X Corp. "Twitter" and "X" are trademarks of X Corp.
