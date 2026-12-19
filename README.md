# ExPGuard

ExPGuard is a static taint analyzer for browser extensions. It models extension scripts and trust boundaries, then traces data from security-sensitive sources through JavaScript and browser APIs to security-relevant sinks. The repository includes an evaluation dataset and test extensions.

## What it analyzes

- Chrome and Edge extensions, plus packaged Firefox add-ons (`.xpi`). Inputs can be unpacked directories, CRX packages, XPI packages, or Chrome Web Store URLs.
- JavaScript data flow across control-flow graphs, lexical scopes, function calls, and imported scripts.
- Extension boundaries, including content scripts, background workers and pages, extension pages, runtime messages, and extension storage.
- Taint flows classified by configurable source, sink, and sanitizer rules, with privilege-aware filtering.

The `samples/` directory contains analysis and regression examples for code execution, extension privileges, storage, network requests, data leakage, and cross-context flows. The ground-truth evaluation corpus is under `datasets/`.

## Requirements

- Node.js 18 or later
- npm

## Install and build

```sh
git clone https://github.com/Yang-Nankai/ExPGuard.git
cd ExPGuard
npm ci
npm run build
```

Use `npm run build` to compile the TypeScript and copy the runtime assets the analyzer needs. `npm run typecheck` checks types without emitting files, and `npm test` runs the Jest suite.

## Run an analysis

```sh
node dist/main.js analyze --type DIR --input ./samples/data_leak --out ./results/data_leak --id aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
```

`--id` is required by the CLI. Use a valid Chrome extension ID for CRX and WEB inputs; for a CRX, pass `unknown` to derive it from the package header. For an XPI without a supplied ID, pass `--id unknown` and ExPGuard will read the Gecko ID from the manifest when available. `--extension-version <version>` adds version metadata to the reports.

Supported input types and options:

| Option | Description |
| --- | --- |
| `--type DIR` | Analyze an unpacked extension directory. |
| `--type CRX` | Analyze a local Chrome extension package. |
| `--type XPI` | Analyze a local Firefox add-on package. |
| `--type WEB` | Download and analyze a Chrome Web Store extension using its URL and extension ID. |
| `--input <path-or-url>` | Input directory, package path, or store URL. |
| `--out <directory>` | Output directory; defaults to `./results`. |
| `--id <extension-id>` | Required extension identifier option. For a CRX, pass its Chrome ID or `unknown` to derive the ID from the package. For an XPI, pass `unknown` to derive a Gecko ID from the manifest when one is present. |
| `--extension-version <version>` | Optional extension version metadata for reports. |
| `--taint-rules <path>` | Layer a JSON, JavaScript, or TypeScript rules file over the bundled defaults. |
| `--html` | Also generate a self-contained HTML report. |

For example, analyze an unpacked Firefox add-on with an ID from its manifest:

```sh
node dist/main.js analyze --type XPI --input ./path/to/addon.xpi --out ./results/addon --id unknown
```

## Results

An analysis writes `analysis.log`, `summary.json`, and—depending on the configured report format—`report.flows.json` and `report.source.md` into the output directory. Pass `--html` to also write `report.html`. The JSON summary records analysis status, files, coverage, and findings. Report artifacts are resolved source-to-sink flows; see [the output format reference](docs/output_format.md).

## Repository layout

- `src/` — loader, extension model, parser, control-flow and def-use analysis, built-in API models, and taint engine.
- `tests/` — unit and integration tests and extension fixtures.
- `samples/` — sample extensions for analysis and regression checks.
- `datasets/` — Chrome, Edge, and Firefox extension sources and evaluation results. The checked-in manual-verification index covers 337 extension instances and 780 confirmed flows.
- `docs/` — architecture, loader, analysis, policy, and report-format references.

See [the architecture overview](docs/architecture.md), [the extension loader](docs/extension_loader.md), and [the taint engine](docs/taint_engine.md) for implementation details.

## License

ISC. See [package.json](package.json).
