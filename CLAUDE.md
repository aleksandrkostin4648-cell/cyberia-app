# CYBERIA - Autonomous Development Project

## Project Overview
This is a fresh project for autonomous development. The goal is to build applications/websites independently with full testing.

## Available Tools & Capabilities
- **Node.js v26.13.1** + npm 11.20.0
- **Python** (via Windows Apps store)
- **REA (Reverse Engineering Agent)** - Full MCP server running with 274 tools
  - JavaScript/TypeScript analysis
  - Web bundle analysis
  - Browser automation (Playwright-based)
  - Electron capture/scenarios
  - Build computer orchestration (agentenv)
  - Managed code (.NET) inspection
  - Artifact inspection (APK, IPA, etc.)

## Missing Dependencies (User Must Install)
- **Git** - Required for version control
- **Docker Desktop** - Required for REA build computers (agentenv)

## Autonomous Operation Rules
1. **No permission prompts** - Use bypass/auto mode when available
2. **Self-test everything** - Run tests after each change
3. **Use REA for analysis** - Inspect binaries, web pages, bundles before modifying
4. **Create project skills** - For recurring run/test patterns
5. **Export Evidence bundles** - For reproducible analysis

## Development Patterns
- **Web apps**: Use `preview_start` from `.claude/launch.json` + Playwright for testing
- **CLI tools**: Direct invocation + output verification
- **Electron**: `capture_electron_scenario` for interaction testing
- **Desktop apps**: `capture_native_ui_scenario` on Windows

## REA Capabilities Available on Windows
- JavaScript application analysis (`analyze_javascript_application`)
- Web bundle analysis (`analyze_web_bundle`)
- Browser automation (`capture_browser_scenario`, `inspect_web_page`)
- Electron inspection (`inspect_electron_page`, `capture_electron_scenario`)
- Build computers (`start_build_computer`, `start_build_capture`)
- Managed artifact inspection (`.NET`)
- Artifact inspection (APK, etc.)
- Evidence export/import

## Commands to Remember
- `preview_start` - Launch dev servers from `.claude/launch.json`
- `preview_snapshot` - Get accessibility tree for testing
- `preview_click` / `preview_fill` - Interact with pages
- `preview_console_logs` - Check for errors
- `export_evidence_bundle` - Save analysis state