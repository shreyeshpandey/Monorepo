# Installation Guide

This guide sets up the handbook build pipeline on Windows using PowerShell + MiKTeX (LuaLaTeX).

## 1. Prerequisites

- Windows PowerShell 5.1+ or PowerShell 7+
- Git
- Scoop package manager
- MiKTeX (installed through Scoop)

## 2. Install Scoop (if not already installed)

Run in PowerShell:

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex
```

## 3. Install MiKTeX

```powershell
scoop install miktex
```

Expected LuaLaTeX path used by this project:

```text
%USERPROFILE%\scoop\apps\miktex\current\texmfs\install\miktex\bin\x64\lualatex.exe
```

## 4. Verify LuaLaTeX

```powershell
$latex = Join-Path $HOME "scoop\apps\miktex\current\texmfs\install\miktex\bin\x64\lualatex.exe"
Test-Path $latex
```

This should return `True`.

## 5. Clone and Open Project

```powershell
git clone https://github.com/shreyeshpandey/Playwright-Notes.git
Set-Location .\Playwright-Notes
```

## 6. Build All Handbooks

```powershell
.\Build-Handbooks.ps1
```

## 7. Build Output Locations

- Per phase generated PDF:
  - `phase1-javascript-foundations/output/phase1-handbook.pdf`
  - `phase2-typescript-essentials/output/phase2-handbook.pdf`
  - `phase3-playwright-basics/output/phase3-handbook.pdf`
- Centralized final PDFs:
  - `handbook-vault/Phase1-Javascript-Foundations-Handbook.pdf`
  - `handbook-vault/Phase2-Typescript-Essentials-Handbook.pdf`
  - `handbook-vault/Phase3-Playwright-Basics-Handbook.pdf`

## 8. Common Issues

- Error: LuaLaTeX not found
  - Confirm MiKTeX install path.
  - Update path in `Build-Handbooks.ps1` if your location differs.
- Missing LaTeX package
  - MiKTeX may prompt/auto-install on first compile.
- Listings language errors
  - Ensure listing language definitions are present in phase `styles/settings.tex`.
