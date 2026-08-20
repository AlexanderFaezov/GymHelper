# Antigravity (AGY) System Customization & Guidelines Integration

This workspace strictly adheres to the standards defined in `agy-customizations` and `antigravity-guide`:

## 1. System Discovery & Persistence
- All workspace-specific operational guidelines, verification gates, and domain rules MUST reside under `.agents/rules/*.md`.
- All multi-step specialized procedures are structured as Skills under `.agents/skills/<name>/SKILL.md`.
- Tools and lifecycle events utilize progressive disclosure and structured artifacts to preserve context and maximize execution fidelity.

## 2. Strict Workflow Enforcement
- When evaluating outputs, designs, or images, the agent MUST always cross-verify against the canonical project specifications before taking modifying actions.
- The agent actively leverages AGY features: background daemons for dev servers, structured artifacts in `.system_generated`, MCP tool integrations, and strict binary verification tables.
