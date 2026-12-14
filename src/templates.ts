export interface TemplateItem {
  id: string;
  label: string;
  markdown: string;
}

export const TEMPLATES: TemplateItem[] = [
  {
    id: "architecture",
    label: "Edge App Architecture",
    markdown: `---
title: Edge App Architecture
markmap:
  colorFreezeLevel: 2
  maxWidth: 280
---

# Edge Application Platform

## Client Experience
- Static Asset Bundle
  - Zero-CDN Offline Assets
  - SHA-256 Verified Manifest
  - SPA Fallback Routing
- Interactive UI
  - Instant Keyboard Navigation
  - Dark & Light Themes
  - Client-Side Export (SVG / HTML)

## Deployment Pipeline
- OpenTofu Module
  - \`edge_module_worker\`
  - \`edge_static_asset_bundle\`
  - \`edge_worker_version\` (\`handlers = []\`)
- Immutable Pinning
  - Commit SHA URLs
  - Content-Addressed Revisions
  - Zero-Downtime Rollouts

## Quality & Security
- Permissive OSS Licenses
  - MIT / Apache-2.0 / BSD
- Automated Verification
  - Bundle Size & Count Limits
  - Headless Browser Smoke Checks
  - Live SHA-256 Reachability
`,
  },
  {
    id: "roadmap",
    label: "Product Roadmap",
    markdown: `# Q3–Q4 Product Roadmap

## Discovery & Research
- User Interviews
  - Power-user workflow study
  - Onboarding friction audit
- Competitive Analysis
  - Latency benchmarks
  - Offline reliability matrix

## Core Engineering
- Performance
  - Sub-50ms interactive paint
  - Zero external network dependencies
- Extensibility
  - Export plugins (SVG, HTML, JSON)
  - Keyboard shortcut palette

## Launch & Growth
- Documentation
  - Interactive quick-start templates
  - Architecture guides
- Community
  - Open-source releases
  - Changelog & migration notes
`,
  },
  {
    id: "system-design",
    label: "System Design Checklist",
    markdown: `# Distributed System Design

## Requirements
- Functional
  - Core API contracts
  - Read / Write patterns
- Non-Functional
  - Availability (99.95%+)
  - Tail latency (p99 < 120ms)
  - Consistency model

## Data & Storage
- Primary Store
  - Partitioning & indexing
  - Backup & point-in-time recovery
- Caching Layer
  - Content-addressed immutable assets
  - Cache invalidation rules

## Operations
- Observability
  - Structured metrics & traces
  - Alert budgets
- Resilience
  - Circuit breakers
  - Graceful degradation
`,
  },
  {
    id: "study",
    label: "Study & Research Notes",
    markdown: `# Visual Thinking with Mindmaps

## Core Principles
- Hierarchy
  - Start with a central topic
  - Branch into 3–6 key themes
- Clarity
  - Keep phrases concise
  - Group related details cleanly

## Markdown Syntax
- Headings (\`#\`, \`##\`, \`###\`)
- Lists (\`-\` and nested items)
- Inline formatting
  - **Bold emphasis**
  - *Italic notes*
  - \`Inline code\`
  - ~~Completed items~~
- Task Checkboxes
  - [x] Draft main branches
  - [x] Review hierarchy
  - [ ] Export mindmap as SVG
`,
  },
];
