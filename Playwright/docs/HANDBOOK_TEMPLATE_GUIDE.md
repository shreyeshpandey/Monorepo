# Reuse This Format For Your Own Handbooks

This project is a reusable template for creating phase-wise, print-friendly technical handbooks.

## Core Pattern

Each phase follows this structure:

```text
phaseX-topic/
  chapters/
  sections/
  styles/
  output/
  main.tex
```

### Recommended Responsibilities

- `main.tex`
  - title page
  - table of contents
  - include order for sections and chapter files
- `chapters/`
  - deep session content
- `sections/`
  - introduction, usage, practice, interview, project, answer key, cheat sheet, conclusion
- `styles/packages.tex`
  - package imports
- `styles/settings.tex`
  - metadata (author/course/phase title), code listing styles, headers/footers

## Step-by-Step: Create A New Course

1. Copy one existing phase folder and rename it.
2. Update metadata in `styles/settings.tex`:
   - course name
   - phase title
   - author
3. Update `main.tex` cover text and include list.
4. Replace chapter content with your own sessions.
5. Keep section files aligned with your learning outcomes.
6. Update `Build-Handbooks.ps1`:
   - add new phase folder,
   - add output handbook filename,
   - add vault filename.
7. Run full build:

```powershell
.\Build-Handbooks.ps1
```

## Content Quality Checklist

For each session/chapter, keep a consistent teaching pattern:

- concept intuition
- definitions and syntax
- worked examples
- common mistakes and fixes
- debugging notes
- interview-style questions
- practice tasks

## Print-Friendly Guidelines

- Use a custom cover page in `main.tex`.
- Keep date removed for stable print editions.
- Use consistent headers/footers via `fancyhdr`.
- Keep one clean final PDF per phase in `handbook-vault/`.

## Naming Conventions

Suggested naming for centralized PDFs:

- `Phase1-Topic-Handbook.pdf`
- `Phase2-Topic-Handbook.pdf`
- `Phase3-Topic-Handbook.pdf`

Keep these names stable so sharing links and archives do not break.

## Optional Improvements

- Add a pre-commit check for LaTeX lint/build.
- Add CI workflow to compile PDFs automatically.
- Add a release process to publish versioned handbook bundles.
