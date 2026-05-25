Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$vault = Join-Path $root "handbook-vault"

$lualatex = $null

if (-not [string]::IsNullOrWhiteSpace($env:MIKTEX_BIN)) {
	$candidate = Join-Path $env:MIKTEX_BIN "lualatex.exe"
	if (Test-Path $candidate) {
		$lualatex = $candidate
	}
}

if ($null -eq $lualatex) {
	$lualatexCmd = Get-Command lualatex -ErrorAction SilentlyContinue
	if ($null -ne $lualatexCmd) {
		$lualatex = $lualatexCmd.Source
	}
}

if ($null -eq $lualatex) {
	$candidates = @(
		(Join-Path $HOME "scoop\apps\miktex\current\texmfs\install\miktex\bin\x64\lualatex.exe"),
		"$env:ProgramFiles\MiKTeX\miktex\bin\x64\lualatex.exe",
		"$env:ProgramFiles\MiKTeX\miktex\bin\lualatex.exe",
		"$env:LOCALAPPDATA\Programs\MiKTeX\miktex\bin\x64\lualatex.exe"
	)

	$lualatex = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
}

if (-not (Test-Path $lualatex)) {
	throw "LuaLaTeX not found. Install MiKTeX and ensure 'lualatex' is on PATH, or install via Scoop at '$HOME\scoop\apps\miktex\current'."
}

if (-not (Test-Path $vault)) {
	New-Item -ItemType Directory -Path $vault | Out-Null
}

$phases = @(
	@{
		Folder = "phase1-javascript-foundations"
		Handbook = "phase1-handbook.pdf"
		VaultName = "Phase1-Javascript-Foundations-Handbook.pdf"
	},
	@{
		Folder = "phase2-typescript-essentials"
		Handbook = "phase2-handbook.pdf"
		VaultName = "Phase2-Typescript-Essentials-Handbook.pdf"
	},
	@{
		Folder = "phase3-playwright-basics"
		Handbook = "phase3-handbook.pdf"
		VaultName = "Phase3-Playwright-Basics-Handbook.pdf"
	}
)

foreach ($phase in $phases) {
	$phasePath = Join-Path $root $phase.Folder
	$outputPath = Join-Path $phasePath "output"
	$mainPdf = Join-Path $outputPath "main.pdf"
	$handbookPdf = Join-Path $outputPath $phase.Handbook
	$vaultPdf = Join-Path $vault $phase.VaultName

	if (-not (Test-Path $phasePath)) {
		Write-Warning "Skipping missing phase folder: $phasePath"
		continue
	}

	Push-Location $phasePath
	try {
		& $lualatex -interaction=nonstopmode -halt-on-error -output-directory=output main.tex
		& $lualatex -interaction=nonstopmode -halt-on-error -output-directory=output main.tex

		if (-not (Test-Path $mainPdf)) {
			throw "Expected PDF not found: $mainPdf"
		}

		Copy-Item $mainPdf $handbookPdf -Force
		Copy-Item $mainPdf $vaultPdf -Force

		$hashMain = (Get-FileHash $mainPdf -Algorithm SHA256).Hash
		$hashHandbook = (Get-FileHash $handbookPdf -Algorithm SHA256).Hash
		$hashVault = (Get-FileHash $vaultPdf -Algorithm SHA256).Hash

		Write-Host "Built $($phase.Folder)"
		Write-Host "  main.pdf       : $mainPdf"
		Write-Host "  handbook copy  : $handbookPdf"
		Write-Host "  vault copy     : $vaultPdf"
		Write-Host "  hashes match   : $($hashMain -eq $hashHandbook -and $hashMain -eq $hashVault)"
	}
	finally {
		Pop-Location
	}
}

Write-Host "All requested handbooks processed."
