$ErrorActionPreference = 'Stop'

$RootDir = Split-Path -Parent $PSScriptRoot
$DistDir = Join-Path $RootDir 'dist'
$HtmlPath = Join-Path $DistDir 'index.html'
$ExePath = Join-Path $DistDir 'MultiverseCodex.exe'

if (-not (Test-Path $HtmlPath)) {
  Write-Host 'Building offline single-file app (dist\index.html)...'
  Push-Location $RootDir
  try {
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
      throw 'dist\index.html was not found and npm is not installed. Either include a prebuilt dist\index.html or install Node.js.'
    }
    if (-not (Test-Path (Join-Path $RootDir 'node_modules'))) {
      npm install
      if ($LASTEXITCODE -ne 0) {
        Write-Host 'Retrying npm install with --legacy-peer-deps...'
        npm install --legacy-peer-deps
        if ($LASTEXITCODE -ne 0) {
          throw "npm install failed with exit code $LASTEXITCODE"
        }
      }
    }
    Write-Host 'Typechecking (tsc --noEmit)...'
    npm run typecheck
    if ($LASTEXITCODE -ne 0) {
      throw "typecheck failed with exit code $LASTEXITCODE"
    }
    Write-Host 'Running engine tests...'
    npm test
    if ($LASTEXITCODE -ne 0) {
      throw "tests failed with exit code $LASTEXITCODE"
    }
    npm run build
    if ($LASTEXITCODE -ne 0) {
      throw "npm run build failed with exit code $LASTEXITCODE"
    }
  } finally {
    Pop-Location
  }
}

if (-not (Test-Path $HtmlPath)) {
  throw "Expected offline bundle at $HtmlPath"
}

$CscCandidates = @(
  "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe",
  "$env:WINDIR\Microsoft.NET\Framework\v4.0.30319\csc.exe"
)
$CscPath = $CscCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $CscPath) {
  throw 'Built-in .NET Framework compiler (csc.exe) not found on this Windows machine.'
}

$TempCs = Join-Path $env:TEMP 'MultiverseCodexLauncher.cs'
$LauncherCode = @'
using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;

internal static class Program
{
    [STAThread]
    private static void Main()
    {
        string appDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "MultiverseCodex"
        );
        Directory.CreateDirectory(appDir);

        string targetHtml = Path.Combine(appDir, "MultiverseCodex.html");
        Assembly asm = Assembly.GetExecutingAssembly();
        using (Stream resource = asm.GetManifestResourceStream("app.html"))
        {
            if (resource == null)
            {
                throw new InvalidOperationException("Embedded offline bundle not found.");
            }
            using (FileStream fs = new FileStream(targetHtml, FileMode.Create, FileAccess.Write))
            {
                resource.CopyTo(fs);
            }
        }

        string fileUri = new Uri(targetHtml).AbsoluteUri;
        string[] edgePaths = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\Edge\Application\msedge.exe")
        };

        foreach (string edge in edgePaths)
        {
            if (File.Exists(edge))
            {
                Process.Start(new ProcessStartInfo
                {
                    FileName = edge,
                    Arguments = "--app=\"" + fileUri + "\" --window-size=1440,900",
                    UseShellExecute = false
                });
                return;
            }
        }

        Process.Start(new ProcessStartInfo
        {
            FileName = fileUri,
            UseShellExecute = true
        });
    }
}
'@

Set-Content -Path $TempCs -Value $LauncherCode -Encoding UTF8

& $CscPath `
  /nologo `
  /target:winexe `
  /optimize+ `
  "/out:$ExePath" `
  "/resource:$HtmlPath,app.html" `
  $TempCs

Remove-Item -Path $TempCs -Force -ErrorAction SilentlyContinue

if (-not (Test-Path $ExePath)) {
  throw 'Failed to compile MultiverseCodex.exe'
}

Write-Host "Created standalone offline executable: $ExePath"
