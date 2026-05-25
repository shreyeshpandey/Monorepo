# Playwright Notes Handbook System

This repository contains a complete LaTeX-based handbook pipeline for a 3-phase learning track:

- Phase 1: JavaScript Foundations
- Phase 2: TypeScript Essentials
- Phase 3: Playwright Basics

It is designed so you can:

- write content in modular chapter and section files,
- compile polished, print-friendly handbooks,
- produce phase-specific PDFs and centralized final PDFs.

## Repository Layout

- `Build-Handbooks.ps1` - root automation script to compile all phases and sync PDFs
- `phase1-javascript-foundations/` - Phase 1 source and output
- `phase2-typescript-essentials/` - Phase 2 source and output
- `phase3-playwright-basics/` - Phase 3 source and output
- `handbook-vault/` - final consolidated PDFs for sharing/printing
- `docs/INSTALLATION.md` - setup and installation instructions
- `docs/HANDBOOK_TEMPLATE_GUIDE.md` - guide to reuse this format for your own course

## Quick Start

1. Install prerequisites (see `docs/INSTALLATION.md`).
2. Open PowerShell in the repository root.
3. Build all handbooks:

```powershell
.\Build-Handbooks.ps1
```

After build, final PDFs will be available in:

- `phaseX-.../output/main.pdf`
- `phaseX-.../output/phaseX-handbook.pdf`
- `handbook-vault/PhaseX-...-Handbook.pdf`

## Build Flow (What The Script Does)

For each phase folder, the script:

1. runs LuaLaTeX twice,
2. verifies `main.pdf` exists,
3. copies to `phaseX-handbook.pdf`,
4. copies to `handbook-vault/...pdf`,
5. validates SHA256 hashes to ensure copies are identical.

## Writing and Extending Content

- Phase entry point: each phase has a `main.tex`.
- Chapters: add/edit files in `chapters/`.
- Shared sections: add/edit files in `sections/`.
- Styling and metadata: update `styles/settings.tex` and `styles/packages.tex`.

For a complete customization workflow, see `docs/HANDBOOK_TEMPLATE_GUIDE.md`.

## Typical Commands

Build all phases:

```powershell
.\Build-Handbooks.ps1
```

Build one phase manually (example: Phase 1):

```powershell
Set-Location .\phase1-javascript-foundations
$latex = Join-Path $HOME "scoop\apps\miktex\current\texmfs\install\miktex\bin\x64\lualatex.exe"
& $latex -interaction=nonstopmode -halt-on-error -output-directory=output main.tex
& $latex -interaction=nonstopmode -halt-on-error -output-directory=output main.tex
```

## Troubleshooting

- `LuaLaTeX not found`:
  - install MiKTeX via Scoop,
  - verify path in `Build-Handbooks.ps1`.
- Listings language errors:
  - define language blocks (for example JavaScript) in phase `styles/settings.tex`.
- PDF not updating:
  - rerun build twice (already done by script),
  - check `output/main.log` for LaTeX errors.

## GitHub Actions (Auto Build)

This repository includes a CI workflow at `.github/workflows/build-handbooks.yml`.

It runs on:

- push to `main`
- pull requests to `main`
- manual trigger via `workflow_dispatch`

The workflow:

1. checks out the repository,
2. installs Scoop and MiKTeX on a Windows runner,
3. runs `./Build-Handbooks.ps1`,
4. uploads generated PDFs as downloadable artifacts:
  - `phase-output-pdfs`
  - `handbook-vault-pdfs`

## Versioning and Publishing

This repo is GitHub-ready and can be pushed with:

```powershell
git remote add origin https://github.com/<your-user>/<your-repo>.git
git push -u origin main
```

## Author

Shreyesh Pandey
