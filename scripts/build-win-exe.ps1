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
  throw 'Expected offline bundle at dist\index.html'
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
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;

// Launcher for the offline Multiverse Codex bundle.
//
// Besides unpacking the embedded single-file HTML, it runs a tiny loopback-only
// HTTP server (127.0.0.1, fixed port) so the app can persist in-app edits the
// same way the Vite dev server does:
//   GET  /                  -> embedded offline bundle
//   GET  /codex-edits.json  -> saved edits sidecar (or an empty default)
//   POST /__codex-save      -> appends/overwrites the codex-edits.json sidecar
// The sidecar (codex-edits.json next to this data folder) is what makes
// Quick-Add, Forge, and card edits survive browser-data clears and reloads in
// the offline exe, where no dev server exists to rewrite cyoaGroups.ts.
internal static class Program
{
    private const int MaxBodyBytes = 8 * 1024 * 1024;
    private static int[] PreferredPorts = new int[] { 48213, 48214, 48215 };
    private static byte[] htmlBytes;
    private static string dataDir;

    [STAThread]
    private static void Main()
    {
        dataDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "MultiverseCodex");
        Directory.CreateDirectory(dataDir);

        Assembly asm = Assembly.GetExecutingAssembly();
        using (Stream resource = asm.GetManifestResourceStream("app.html"))
        {
            if (resource == null)
            {
                throw new InvalidOperationException("Embedded offline bundle not found.");
            }
            using (MemoryStream ms = new MemoryStream())
            {
                resource.CopyTo(ms);
                htmlBytes = ms.ToArray();
            }
        }

        // Always extract the HTML so the file:// fallback keeps working.
        string targetHtml = Path.Combine(dataDir, "MultiverseCodex.html");
        File.WriteAllBytes(targetHtml, htmlBytes);

        string appUrl = null;
        foreach (int port in PreferredPorts)
        {
            string candidateUrl = "http://localhost:" + port + "/";
            if (IsServerAlive(port))
            {
                // Another MultiverseCodex instance is already serving.
                appUrl = candidateUrl;
                break;
            }
            if (TryStartServer(port))
            {
                appUrl = candidateUrl;
                break;
            }
        }

        string fileUri = new Uri(targetHtml).AbsoluteUri;
        string profileDir = Path.Combine(dataDir, "EdgeProfile");
        string[] edgePaths = new[]
        {
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), @"Microsoft\Edge\Application\msedge.exe"),
            Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), @"Microsoft\Edge\Application\msedge.exe")
        };

        foreach (string edgePath in edgePaths)
        {
            if (!File.Exists(edgePath))
            {
                continue;
            }
            string launchTarget = appUrl ?? fileUri;
            ProcessStartInfo psi = new ProcessStartInfo();
            psi.FileName = edgePath;
            psi.Arguments = "--app=\"" + launchTarget + "\" --user-data-dir=\"" + profileDir
                + "\" --window-size=1440,900 --no-first-run --no-default-browser-check";
            psi.UseShellExecute = false;
            Process edge = null;
            try
            {
                edge = Process.Start(psi);
            }
            catch
            {
                edge = null;
            }
            if (edge != null)
            {
                // Keep this process (and its loopback server) alive for as long
                // as the app window is open. A dedicated user-data-dir keeps the
                // launched browser process alive until the window closes.
                edge.WaitForExit();
                return;
            }
        }

        // No Edge found: open the file directly with the default browser.
        // (The loopback server thread is background work; it dies with us.)
        Process.Start(new ProcessStartInfo
        {
            FileName = fileUri,
            UseShellExecute = true
        });
    }

    private static bool IsServerAlive(int port)
    {
        try
        {
            using (TcpClient client = new TcpClient())
            {
                client.Connect(IPAddress.Loopback, port);
                return true;
            }
        }
        catch
        {
            return false;
        }
    }

    private static bool TryStartServer(int port)
    {
        try
        {
            TcpListener listener = new TcpListener(IPAddress.Loopback, port);
            listener.Start();
            Thread thread = new Thread(delegate() { ServeLoop(listener); });
            thread.IsBackground = true;
            thread.Start();
            return true;
        }
        catch
        {
            return false;
        }
    }

    private static void ServeLoop(object state)
    {
        TcpListener listener = (TcpListener)state;
        while (true)
        {
            TcpClient client;
            try
            {
                client = listener.AcceptTcpClient();
            }
            catch
            {
                return;
            }
            try
            {
                HandleClient(client);
            }
            catch
            {
                // Keep serving whatever happened inside one request.
            }
        }
    }

    private static void HandleClient(TcpClient client)
    {
        using (client)
        using (NetworkStream stream = client.GetStream())
        {
            stream.ReadTimeout = 10000;
            string header = ReadHeader(stream);
            if (header.Length == 0)
            {
                return;
            }
            string[] headerLines = header.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
            string[] parts = headerLines[0].Split(' ');
            string method = parts.Length > 0 ? parts[0].ToUpperInvariant() : "";
            string path = parts.Length > 1 ? parts[1] : "/";
            int query = path.IndexOf('?');
            if (query >= 0)
            {
                path = path.Substring(0, query);
            }

            if (method == "GET" && (path == "/" || path == "/index.html"))
            {
                WriteResponse(stream, 200, "text/html; charset=utf-8", htmlBytes);
            }
            else if (method == "GET" && path == "/codex-edits.json")
            {
                WriteResponse(stream, 200, "application/json", ReadEditsFile());
            }
            else if (method == "POST" && path == "/__codex-save")
            {
                int length = GetContentLength(header);
                byte[] body = ReadBody(stream, length);
                if (body == null || body.Length == 0 || body[0] != (byte)'{')
                {
                    WriteResponse(stream, 400, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false}"));
                }
                else if (WriteEditsFile(body))
                {
                    WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
                }
                else
                {
                    WriteResponse(stream, 500, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false}"));
                }
            }
            else
            {
                WriteResponse(stream, 404, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false}"));
            }
        }
    }

    private static string ReadHeader(NetworkStream stream)
    {
        byte[] buffer = new byte[64 * 1024];
        int length = 0;
        while (length < buffer.Length)
        {
            int b = stream.ReadByte();
            if (b < 0)
            {
                break;
            }
            buffer[length++] = (byte)b;
            if (length >= 4
                && buffer[length - 4] == 13 && buffer[length - 3] == 10
                && buffer[length - 2] == 13 && buffer[length - 1] == 10)
            {
                break;
            }
        }
        return Encoding.ASCII.GetString(buffer, 0, length);
    }

    private static int GetContentLength(string header)
    {
        string[] lines = header.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
        for (int i = 1; i < lines.Length; i++)
        {
            string line = lines[i].Trim();
            if (line.StartsWith("Content-Length:", StringComparison.OrdinalIgnoreCase))
            {
                int value;
                if (int.TryParse(line.Substring("Content-Length:".Length).Trim(), out value))
                {
                    return value;
                }
            }
        }
        return 0;
    }

    private static byte[] ReadBody(NetworkStream stream, int length)
    {
        if (length <= 0 || length > MaxBodyBytes)
        {
            return null;
        }
        byte[] body = new byte[length];
        int offset = 0;
        while (offset < length)
        {
            int read = stream.Read(body, offset, length - offset);
            if (read <= 0)
            {
                break;
            }
            offset += read;
        }
        if (offset < length)
        {
            return null;
        }
        return body;
    }

    private static void WriteResponse(NetworkStream stream, int status, string contentType, byte[] body)
    {
        string statusText = status == 200 ? "OK" : (status == 400 ? "Bad Request" : (status == 500 ? "Internal Server Error" : "Not Found"));
        string head = "HTTP/1.1 " + status + " " + statusText + "\r\n"
            + "Content-Type: " + contentType + "\r\n"
            + "Content-Length: " + (body == null ? 0 : body.Length) + "\r\n"
            + "Connection: close\r\n"
            + "Cache-Control: no-store\r\n"
            + "\r\n";
        byte[] headBytes = Encoding.ASCII.GetBytes(head);
        stream.Write(headBytes, 0, headBytes.Length);
        if (body != null && body.Length > 0)
        {
            stream.Write(body, 0, body.Length);
        }
        stream.Flush();
    }

    private static string EditsPath
    {
        get { return Path.Combine(dataDir, "codex-edits.json"); }
    }

    private static byte[] ReadEditsFile()
    {
        try
        {
            if (File.Exists(EditsPath))
            {
                return File.ReadAllBytes(EditsPath);
            }
        }
        catch
        {
        }
        return Encoding.UTF8.GetBytes("{\"entryOverrides\":{},\"customGroups\":[],\"customSectionEntries\":[]}");
    }

    private static bool WriteEditsFile(byte[] body)
    {
        try
        {
            string tempPath = EditsPath + ".tmp";
            File.WriteAllBytes(tempPath, body);
            if (File.Exists(EditsPath))
            {
                File.Delete(EditsPath);
            }
            File.Move(tempPath, EditsPath);
            return true;
        }
        catch
        {
            return false;
        }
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

Write-Host 'Created standalone offline executable: dist\MultiverseCodex.exe'
Write-Host 'In-app edits persist to %LocalAppData%\MultiverseCodex\codex-edits.json'
