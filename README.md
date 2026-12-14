# Markmap (Takosumi / Takoform Edge)

Interactive Markdown-to-Mindmap editor that transforms plain Markdown outlines into zoomable, collapsible SVG mindmaps directly in the browser.

This repository packages a zero-CDN static web application powered by upstream [markmap/markmap](https://github.com/markmap/markmap) (`markmap-lib` and `markmap-view`) for one-click deployment on **Takosumi** and **Takoform Edge** using a **static-only `WorkerVersion`** (`handlers = []`, zero Worker code bundles, zero runtime CDN calls).

## Upstream Attribution & License

- **Upstream project**: [markmap/markmap](https://github.com/markmap/markmap)
- **Upstream author**: Gerald
- **License**: `MIT` (see the `LICENSE` file in this repository)

## Features

- Live split-pane Markdown editor with instant SVG mindmap rendering
- Pan, zoom, fit-to-screen, expand/collapse branches, and dark/light themes
- Built-in templates (Architecture, Product Roadmap, System Design, Study Notes)
- One-click standalone SVG and self-contained HTML export
- 100% client-side and offline-ready with zero external CDN requests

## Deployment Architecture

The OpenTofu module under [`deploy/takoform-edge-v1/`](deploy/takoform-edge-v1/) provisions a pure static-asset Edge Worker using `registry.opentofu.org/takos-inc/edge` (`v1.0.1`):

- `edge_module_worker.app`
- `edge_static_asset_bundle.assets` (immutable `StaticAssetBundle/1.0.0` pinned by Git commit SHA and SHA-256 digest)
- `edge_worker_version.app` (`handlers = []`, `run_worker_first = false`, `not_found_handling = "single_page_application"`, zero Worker scripts)
- `edge_worker_deployment.app` (`weight = 10000`)
- `edge_worker_endpoint.app`

## Validation

```sh
cd deploy/takoform-edge-v1
tofu init -backend=false
tofu validate
```
