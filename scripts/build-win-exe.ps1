$ErrorActionPreference = 'Stop'

$RootDir = Split-Path -Parent $PSScriptRoot
$DistDir = Join-Path $RootDir 'dist'
$HtmlPath = Join-Path $DistDir 'index.html'
$ExePath = Join-Path $DistDir 'MultiverseCodex.exe'

$Running = Get-Process -Name 'MultiverseCodex' -ErrorAction SilentlyContinue
if ($Running) {
  throw 'MultiverseCodex.exe is currently running (its launcher keeps a save server alive). Close it (and its browser window), then run this build again.'
}

$NeedsBuild = -not (Test-Path $HtmlPath)
if (-not $NeedsBuild) {
  $HtmlTime = (Get-Item $HtmlPath).LastWriteTimeUtc
  $ScanPaths = @(
    (Join-Path $RootDir 'src'),
    (Join-Path $RootDir 'public'),
    (Join-Path $RootDir 'index.html'),
    (Join-Path $RootDir 'vite.config.ts'),
    (Join-Path $RootDir 'package.json'),
    (Join-Path $RootDir 'scripts\persisted-edits-schema.ts'),
    (Join-Path $RootDir 'scripts\card-images-schema.ts')
  ) | Where-Object { Test-Path $_ }
  $NewerSource = Get-ChildItem -Path $ScanPaths -Recurse -File -ErrorAction SilentlyContinue |
    Where-Object { $_.LastWriteTimeUtc -gt $HtmlTime } |
    Select-Object -First 1
  if ($NewerSource) {
    Write-Host ("dist\index.html is older than " + $NewerSource.FullName + "; rebuilding...")
    $NeedsBuild = $true
  }
}

if ($NeedsBuild) {
  Write-Host 'Building offline single-file app (dist\index.html)...'
  Push-Location $RootDir
  try {
    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
      throw 'dist\index.html is missing or stale and npm is not installed, so it cannot be rebuilt. Install Node.js (or restore a current prebuilt dist\index.html).'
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
using System.Globalization;
using System.IO;
using System.Collections;
using System.Collections.Generic;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

// Launcher for the offline Multiverse Codex bundle.
//
// It unpacks the embedded single-file HTML and serves it on a loopback-only
// HTTP server (127.0.0.1, fixed port):
//   GET    /                               -> embedded offline bundle
//   GET    /codex-edits.json               -> legacy sidecar, read-only (old builds stored
//                                             edits here; the app migrates it into
//                                             localStorage once and never writes it again)
//   POST   /__codex-save                   -> writes the in-app edits back into the repo's
//                                             src/data/*.ts PERSISTED_EDITS blocks, the same
//                                             way the Vite dev server does (the exe must run
//                                             from a checkout for a src/data folder to exist)
//   GET    /__codex-images                 -> returns reconciled src/data/images/manifest.json
//   GET    /__codex-images/file/<filename> -> serves a validated image file from src/data/images/
//   POST   /__codex-images                 -> saves a card image file or URL into src/data/images/
//   DELETE /__codex-images?entryId=<id>    -> removes a card image entry and local file
//   GET    /__codex-ping                   -> app heartbeat (open tab)
//   POST   /__codex-shutdown               -> app close beacon; the server exits after a
//                                             5s grace period unless another request arrives
// With Edge installed the app opens in an Edge --app window; otherwise it
// opens in the default browser (e.g. Firefox) over the loopback server —
// never file://, which would leave the app without its save endpoint.
// When the app runs with localStorage as its only persistence layer (no
// src/data folder found), the POST is refused and localStorage keeps the
// edits until the next write-capable launch.
internal static class Program
{
    private const int MaxBodyBytes = 8 * 1024 * 1024;
    private const int MaxImageUploadBytes = 5 * 1024 * 1024;
    private const string ImagesManifestFilename = "manifest.json";
    private const string ImagesEndpoint = "/__codex-images";
    private const string ImagesFilePrefix = "/__codex-images/file/";
    private const string EpochIso = "1970-01-01T00:00:00.000Z";
    private static readonly Regex SafeFilenameRegex = new Regex(@"^[A-Za-z0-9_-]+\.(webp|jpg|png)\z");
    private static readonly Regex SimpleIdRegex = new Regex(@"^[A-Za-z0-9_-]{1,64}\z");
    private const string BlockStart = "/* PERSISTED_EDITS_START";
    private const string BlockEnd = "/* PERSISTED_EDITS_END */";
    private static readonly string[] DataFileNames = new string[]
    {
        "cyoaGroups.ts",
        "franchiseOrigins.ts",
        "powersAndSetting.ts",
        "sectionsCatalog.ts",
        "constants.ts",
    };
    private static readonly string[] OverrideKeys = new string[]
    {
        "title", "universe", "primaryTag", "requires", "description",
        "cpDelta", "maxRank", "rankLabels", "createdAt", "updatedAt",
    };
    private static readonly string[] OptionKeys = new string[]
    {
        "id", "title", "originalTitle", "universe", "tags", "cpDelta",
        "description", "requires", "grantsTags", "maxRank", "rankLabels",
        "customInputLabel", "customInputPlaceholder", "isCustom",
    };
    private static readonly string[] GroupKeys = new string[]
    {
        "id", "number", "title", "subtitle", "chapter", "options",
        "polarity", "isCustom",
    };
    private static readonly string[] EntryKeys = new string[]
    {
        "id", "section", "title", "originalTitle", "universe",
        "categoryLabel", "category", "cpDelta", "description", "requires",
        "grantsTags", "customInputLabel", "customInputPlaceholder", "isCustom",
    };
    private static int[] PreferredPorts = new int[] { 48213, 48214, 48215 };
    private static byte[] htmlBytes;
    private static string dataDir;
    private static string repoRoot;

    [STAThread]
    private static void Main()
    {
        dataDir = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "MultiverseCodex");
        Directory.CreateDirectory(dataDir);
        repoRoot = FindRepoRoot();
        Log("launcher started; repoRoot=" + (repoRoot ?? "(none found)"));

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
        bool startedServer = false;
        foreach (int port in PreferredPorts)
        {
            string candidateUrl = "http://localhost:" + port + "/";
            if (TryStartServer(port))
            {
                startedServer = true;
                ResetStartupTimer();
                Log("started Codex server on port " + port);
                appUrl = candidateUrl;
                break;
            }
            int probe = ProbePort(port);
            if (probe == 1)
            {
                Log("reusing running Codex server on port " + port);
                appUrl = candidateUrl;
                break;
            }
            Log("port " + port + " is busy (probe=" + probe + "); trying next port");
        }
        if (appUrl == null)
        {
            Log("WARNING: could not bind or reuse any preferred port; falling back to file://");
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
            string launchUrl = appUrl ?? fileUri;
            ProcessStartInfo psi = new ProcessStartInfo();
            psi.FileName = edgePath;
            psi.Arguments = "--app=\"" + launchUrl + "\" --user-data-dir=\"" + profileDir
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
                if (!startedServer)
                {
                    Log("launched Edge app window without local server ownership; launcher exiting");
                    return;
                }
                ResetStartupTimer();
                Log("launched Edge app window; waiting for app lifecycle");
                WaitForAppExit(edge);
                return;
            }
        }

        // No Edge found: open in the default browser over the loopback server,
        // so /__codex-save and localStorage (stable localhost origin) work.
        // Opening the file:// URL instead would leave the app without its save
        // endpoint and with a fragile per-file storage origin.
        string launchTarget = appUrl ?? fileUri;
        Process browser = null;
        try
        {
            browser = Process.Start(new ProcessStartInfo
            {
                FileName = launchTarget,
                UseShellExecute = true
            });
        }
        catch
        {
            browser = null;
        }

        if (!startedServer)
        {
            Log("launched default browser without local server ownership; launcher exiting");
            return;
        }
        ResetStartupTimer();
        Log("launched default browser; waiting for app lifecycle");
        WaitForAppExit(browser);
    }

    private const double StartupTimeoutSeconds = 60.0;
    private const double ShutdownGraceSeconds = 5.0;
    private const double PostBrowserExitQuietSeconds = 75.0;
    private const double OpenBrowserQuietSeconds = 180.0;
    private static readonly object ImagesLock = new object();
    private static readonly object SaveLock = new object();
    private static readonly object LogLock = new object();
    private static long lastRequestTicks = DateTime.UtcNow.Ticks;
    private static long shutdownRequestedTicks = 0;
    private static int hasSeenRequest = 0;
    private static int hasLoggedFirstRequest = 0;

    private static void ResetStartupTimer()
    {
        Interlocked.Exchange(ref lastRequestTicks, DateTime.UtcNow.Ticks);
        Interlocked.Exchange(ref shutdownRequestedTicks, 0);
    }

    private static void TouchLastRequest(string method, string path)
    {
        Interlocked.Exchange(ref lastRequestTicks, DateTime.UtcNow.Ticks);
        Interlocked.Exchange(ref shutdownRequestedTicks, 0);
        Interlocked.Exchange(ref hasSeenRequest, 1);
        if (Interlocked.CompareExchange(ref hasLoggedFirstRequest, 1, 0) == 0)
        {
            Log("first request received: " + method + " " + path);
        }
    }

    private static void MarkShutdownRequested()
    {
        long now = DateTime.UtcNow.Ticks;
        Interlocked.Exchange(ref lastRequestTicks, now);
        Interlocked.Exchange(ref shutdownRequestedTicks, now);
    }

    private static double GetSecondsSinceTicks(long ticks)
    {
        return (DateTime.UtcNow - new DateTime(ticks, DateTimeKind.Utc)).TotalSeconds;
    }

    private static double GetSecondsSinceLastRequest()
    {
        return GetSecondsSinceTicks(Interlocked.Read(ref lastRequestTicks));
    }

    // Keeps the loopback server alive across Edge single-instance handoffs,
    // native file-picker dialogs, and background-tab timer throttling, while
    // still shutting down promptly after a real close beacon (/__codex-shutdown)
    // unless a refresh or second tab cancels it with a follow-up request.
    private static void WaitForAppExit(Process browserProcess)
    {
        bool browserExited = (browserProcess == null);
        DateTime deadline = DateTime.UtcNow.AddHours(24);
        while (DateTime.UtcNow < deadline)
        {
            if (!browserExited)
            {
                try
                {
                    if (browserProcess.HasExited)
                    {
                        browserExited = true;
                        Log("browser process exited; keeping server alive for heartbeats");
                    }
                }
                catch
                {
                    browserExited = true;
                    Log("browser process status unavailable; keeping server alive for heartbeats");
                }
            }

            long shutdownTicks = Interlocked.Read(ref shutdownRequestedTicks);
            if (shutdownTicks > 0 && GetSecondsSinceTicks(shutdownTicks) >= ShutdownGraceSeconds)
            {
                Log("server exiting: shutdown beacon grace period elapsed");
                return;
            }

            if (Interlocked.CompareExchange(ref hasSeenRequest, 0, 0) == 0)
            {
                if (GetSecondsSinceLastRequest() >= StartupTimeoutSeconds)
                {
                    Log("server exiting: no request received within " + StartupTimeoutSeconds + "s startup timeout");
                    return;
                }
            }
            else if (browserExited)
            {
                if (GetSecondsSinceLastRequest() >= PostBrowserExitQuietSeconds)
                {
                    Log("server exiting: quiet period elapsed after browser exit");
                    return;
                }
            }
            else
            {
                if (GetSecondsSinceLastRequest() >= OpenBrowserQuietSeconds)
                {
                    Log("server exiting: quiet period elapsed while browser remained open");
                    return;
                }
            }

            Thread.Sleep(250);
        }
        Log("server exiting: 24h max lifetime reached");
    }

    // Returns 0 if the port is unused, 1 if an image-capable Codex launcher is
    // listening, or 2 if an older or unrelated process occupies the port.
    private static int ProbePort(int port)
    {
        try
        {
            using (TcpClient client = new TcpClient())
            {
                client.ReceiveTimeout = 1500;
                client.SendTimeout = 1500;
                client.Connect(IPAddress.Loopback, port);
                using (NetworkStream stream = client.GetStream())
                {
                    byte[] req = Encoding.ASCII.GetBytes(
                        "GET " + ImagesEndpoint + " HTTP/1.1\r\n"
                        + "Host: localhost:" + port + "\r\n"
                        + "Connection: close\r\n"
                        + "\r\n");
                    stream.Write(req, 0, req.Length);
                    stream.Flush();
                    byte[] buf = new byte[4096];
                    int total = 0;
                    while (total < buf.Length)
                    {
                        int n = stream.Read(buf, total, buf.Length - total);
                        if (n <= 0)
                        {
                            break;
                        }
                        total += n;
                    }
                    string resp = Encoding.UTF8.GetString(buf, 0, total);
                    if (resp.IndexOf("application/json", StringComparison.OrdinalIgnoreCase) >= 0
                        && (resp.IndexOf("\"manifest\"", StringComparison.Ordinal) >= 0
                            || resp.IndexOf("\"no checkout found\"", StringComparison.Ordinal) >= 0))
                    {
                        return 1;
                    }
                    return 2;
                }
            }
        }
        catch (SocketException)
        {
            return 0;
        }
        catch
        {
            return 2;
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
                // Dispatch each connection on a worker thread so idle browser
                // preconnect sockets never stall /__codex-images or other API calls.
                ThreadPool.QueueUserWorkItem(HandleClientWorker, client);
            }
            catch (Exception ex)
            {
                Log("queue request failed: " + ex.GetType().Name + ": " + ex.Message);
                try { client.Close(); } catch { }
            }
        }
    }

    private static void HandleClientWorker(object state)
    {
        TcpClient client = (TcpClient)state;
        try
        {
            HandleClient(client);
        }
        catch (Exception ex)
        {
            Log("request error: " + ex.GetType().Name + ": " + ex.Message);
            try { client.Close(); } catch { }
        }
    }

    private static void HandleClient(TcpClient client)
    {
        using (client)
        using (NetworkStream stream = client.GetStream())
        {
            stream.ReadTimeout = 10000;
            bool headerComplete;
            string header = ReadHeader(stream, out headerComplete);
            if (!headerComplete || header.Length == 0)
            {
                return;
            }
            string[] headerLines = header.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
            string[] parts = headerLines[0].Split(' ');
            string method = parts.Length > 0 ? parts[0].ToUpperInvariant() : "";
            string rawTarget = parts.Length > 1 ? parts[1] : "/";
            string path = rawTarget;
            string queryString = "";
            int query = rawTarget.IndexOf('?');
            if (query >= 0)
            {
                path = rawTarget.Substring(0, query);
                queryString = rawTarget.Substring(query + 1);
            }
            bool bodyConsumed = false;

            if (method == "GET" && (path == "/" || path == "/index.html"))
            {
                TouchLastRequest(method, path);
                WriteResponse(stream, 200, "text/html; charset=utf-8", htmlBytes);
            }
            else if (method == "GET" && path == "/codex-edits.json")
            {
                TouchLastRequest(method, path);
                WriteResponse(stream, 200, "application/json", ReadEditsFile());
            }
            else if (method == "POST" && path == "/__codex-shutdown")
            {
                if (!IsSameOriginRequest(headerLines))
                {
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    WriteResponse(stream, 403, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"cross-origin request rejected\"}"));
                }
                else
                {
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    MarkShutdownRequested();
                    Log("shutdown beacon received");
                    WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
                }
            }
            else if (method == "GET" && path == "/__codex-ping")
            {
                TouchLastRequest(method, path);
                WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
            }
            else if (path.StartsWith(ImagesFilePrefix, StringComparison.Ordinal))
            {
                TouchLastRequest(method, path);
                if (method != "GET")
                {
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    SendJsonError(stream, 405, "Method not allowed");
                }
                else
                {
                    HandleGetImageFile(stream, path.Substring(ImagesFilePrefix.Length));
                }
            }
            else if (path == ImagesEndpoint)
            {
                TouchLastRequest(method, path);
                if (method == "GET")
                {
                    HandleGetImagesManifest(stream);
                }
                else if (method == "POST")
                {
                    HandlePostImage(stream, headerLines, header, ref bodyConsumed);
                }
                else if (method == "DELETE")
                {
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    HandleDeleteImage(stream, headerLines, queryString);
                }
                else
                {
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    SendJsonError(stream, 405, "Method not allowed");
                }
            }
            else if (method == "POST" && path == "/__codex-save")
            {
                TouchLastRequest(method, path);
                if (!IsSameOriginRequest(headerLines))
                {
                    Log("save rejected: cross-origin request");
                    DrainRequestBody(stream, header, ref bodyConsumed);
                    WriteResponse(stream, 403, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"cross-origin request rejected\"}"));
                }
                else
                {
                    long length = GetContentLength(header);
                    if (length > MaxBodyBytes)
                    {
                        DrainRequestBody(stream, header, ref bodyConsumed);
                        SendJsonError(stream, 413, "Request body exceeds 8 MB limit");
                    }
                    else
                    {
                        SendContinueIfExpected(stream, headerLines);
                        byte[] body = ReadBody(stream, (int)length);
                        bodyConsumed = true;
                        string error;
                        lock (SaveLock)
                        {
                            error = body == null ? "request body missing" : WriteSourceEdits(body);
                        }
                        if (error == null)
                        {
                            Log("save ok (" + length + " bytes)");
                            WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
                        }
                        else
                        {
                            Log("save refused: " + error);
                            WriteResponse(
                                stream,
                                500,
                                "application/json",
                                Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":" + JsonString(error) + "}"));
                        }
                    }
                }
            }
            else
            {
                DrainRequestBody(stream, header, ref bodyConsumed);
                WriteResponse(stream, 404, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false}"));
            }

            // Half-close the send side after flushing so Edge/Chromium reads the
            // full JSON or image body before receiving TCP close on loopback.
            try
            {
                client.Client.Shutdown(SocketShutdown.Send);
            }
            catch
            {
            }
        }
    }

    private static string ReadHeader(NetworkStream stream, out bool complete)
    {
        complete = false;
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
                complete = true;
                break;
            }
        }
        return Encoding.ASCII.GetString(buffer, 0, length);
    }

    private static void SendContinueIfExpected(NetworkStream stream, string[] headerLines)
    {
        string expectHeader = GetHeaderValue(headerLines, "Expect");
        if (!string.IsNullOrEmpty(expectHeader)
            && expectHeader.IndexOf("100-continue", StringComparison.OrdinalIgnoreCase) >= 0)
        {
            byte[] cont = Encoding.ASCII.GetBytes("HTTP/1.1 100 Continue\r\n\r\n");
            stream.Write(cont, 0, cont.Length);
            stream.Flush();
        }
    }

    // Drains unread request bytes (bounded to MaxBodyBytes with a short timeout)
    // before closing error responses so Windows loopback TCP does not send RST.
    private static void DrainRequestBody(NetworkStream stream, string header, ref bool bodyConsumed)
    {
        if (bodyConsumed)
        {
            return;
        }
        bodyConsumed = true;
        long remaining = GetContentLength(header);
        if (remaining <= 0)
        {
            return;
        }
        if (remaining > MaxBodyBytes)
        {
            remaining = MaxBodyBytes;
        }
        int originalTimeout = stream.ReadTimeout;
        try
        {
            stream.ReadTimeout = 1000;
            byte[] discard = new byte[8192];
            while (remaining > 0)
            {
                int toRead = remaining < discard.Length ? (int)remaining : discard.Length;
                int read = stream.Read(discard, 0, toRead);
                if (read <= 0)
                {
                    break;
                }
                remaining -= read;
            }
        }
        catch
        {
        }
        finally
        {
            try
            {
                stream.ReadTimeout = originalTimeout;
            }
            catch
            {
            }
        }
    }

    private static string GetHeaderValue(string[] lines, string headerName)
    {
        string prefix = headerName + ":";
        for (int i = 1; i < lines.Length; i++)
        {
            string line = lines[i].Trim();
            if (line.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
            {
                return line.Substring(prefix.Length).Trim();
            }
        }
        return null;
    }

    private static bool IsSameOriginRequest(string[] lines)
    {
        string originHeader = GetHeaderValue(lines, "Origin");
        string hostHeader = GetHeaderValue(lines, "Host");
        if (string.IsNullOrEmpty(originHeader) || string.IsNullOrEmpty(hostHeader))
        {
            return false;
        }
        Uri originUri;
        if (!Uri.TryCreate(originHeader, UriKind.Absolute, out originUri))
        {
            return false;
        }
        if (originUri.Scheme != Uri.UriSchemeHttp && originUri.Scheme != Uri.UriSchemeHttps)
        {
            return false;
        }
        return string.Equals(originUri.Authority, hostHeader, StringComparison.OrdinalIgnoreCase);
    }

    private static long GetContentLength(string header)
    {
        string[] lines = header.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
        string raw = GetHeaderValue(lines, "Content-Length");
        long value;
        if (!string.IsNullOrEmpty(raw) && long.TryParse(raw, NumberStyles.Integer, CultureInfo.InvariantCulture, out value) && value >= 0)
        {
            return value;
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
        WriteResponse(stream, status, contentType, body, false);
    }

    private static void WriteResponse(NetworkStream stream, int status, string contentType, byte[] body, bool noSniff)
    {
        string statusText = "Not Found";
        if (status == 200) statusText = "OK";
        else if (status == 400) statusText = "Bad Request";
        else if (status == 403) statusText = "Forbidden";
        else if (status == 405) statusText = "Method Not Allowed";
        else if (status == 413) statusText = "Payload Too Large";
        else if (status == 500) statusText = "Internal Server Error";

        string head = "HTTP/1.1 " + status + " " + statusText + "\r\n"
            + "Content-Type: " + contentType + "\r\n"
            + "Content-Length: " + (body == null ? 0 : body.Length) + "\r\n"
            + (noSniff ? "X-Content-Type-Options: nosniff\r\n" : "")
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

    // Walks up from the exe looking for a src/data/cyoaGroups.ts checkout.
    private static void Log(string message)
    {
        try
        {
            string exePath = Assembly.GetExecutingAssembly().Location;
            string logPath = Path.Combine(Path.GetDirectoryName(exePath), "MultiverseCodex.log");
            string line = DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture) + " " + message + Environment.NewLine;
            lock (LogLock)
            {
                File.AppendAllText(logPath, line);
            }
        }
        catch
        {
        }
    }

    private static string FindRepoRoot()
    {
        try
        {
            string dir = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
            for (int i = 0; i < 8 && dir != null; i++)
            {
                if (File.Exists(Path.Combine(dir, "src", "data", "cyoaGroups.ts")))
                {
                    return dir;
                }
                dir = Path.GetDirectoryName(dir);
            }
        }
        catch
        {
        }
        return null;
    }

    private static Dictionary<string, object> AsDict(object value)
    {
        return value as Dictionary<string, object>;
    }

    private static ArrayList AsList(object value)
    {
        if (value is ArrayList) return (ArrayList)value;
        if (value is string || !(value is IEnumerable))
        {
            return null;
        }
        ArrayList list = new ArrayList();
        foreach (object item in (IEnumerable)value)
        {
            list.Add(item);
        }
        return list;
    }

    private static int AsInt(object value)
    {
        if (value is int) return (int)value;
        if (value is decimal) return (int)Math.Round((decimal)value);
        double d;
        try
        {
            d = Convert.ToDouble(value);
        }
        catch
        {
            return 0;
        }
        if (double.IsNaN(d) || double.IsInfinity(d))
        {
            return 0;
        }
        return (int)Math.Round(d);
    }

    private static bool IsStringList(object value)
    {
        ArrayList list = AsList(value);
        if (list == null)
        {
            return false;
        }
        foreach (object item in list)
        {
            if (!(item is string))
            {
                return false;
            }
        }
        return true;
    }

    private static ArrayList StringList(object value)
    {
        ArrayList list = AsList(value);
        ArrayList result = new ArrayList();
        foreach (object item in list)
        {
            result.Add((string)item);
        }
        return result;
    }

    private static readonly HashSet<string> IntValueKeys = new HashSet<string> { "cpDelta", "maxRank" };
    private static readonly HashSet<string> StringListValueKeys = new HashSet<string> { "requires", "grantsTags", "tags", "rankLabels" };
    private static readonly HashSet<string> TrueFlagValueKeys = new HashSet<string> { "isCustom" };

    private static Dictionary<string, object> SanitizeDict(Dictionary<string, object> raw, string[] allowedKeys)
    {
        if (raw == null)
        {
            return null;
        }
        var result = new Dictionary<string, object>();
        foreach (string key in allowedKeys)
        {
            if (!raw.ContainsKey(key))
            {
                continue;
            }
            object value = raw[key];
            if (IntValueKeys.Contains(key))
            {
                result[key] = AsInt(value);
            }
            else if (StringListValueKeys.Contains(key))
            {
                if (IsStringList(value))
                {
                    result[key] = StringList(value);
                }
            }
            else if (TrueFlagValueKeys.Contains(key))
            {
                if (value is bool && (bool)value)
                {
                    result[key] = true;
                }
            }
            else if (key == "options")
            {
                result[key] = SanitizeList(value, OptionKeys);
            }
            else if (value is string)
            {
                result[key] = (string)value;
            }
        }
        return result;
    }

    private static Dictionary<string, object> SanitizeOverrides(object raw)
    {
        var source = AsDict(raw);
        var result = new Dictionary<string, object>();
        if (source == null)
        {
            return result;
        }
        foreach (var kv in source)
        {
            Dictionary<string, object> sanitized = SanitizeDict(AsDict(kv.Value), OverrideKeys);
            if (sanitized != null && sanitized.Count > 0)
            {
                result[kv.Key] = sanitized;
            }
        }
        return result;
    }

    private static ArrayList SanitizeList(object raw, string[] allowedKeys)
    {
        ArrayList source = AsList(raw);
        var result = new ArrayList();
        if (source == null)
        {
            return result;
        }
        foreach (object item in source)
        {
            Dictionary<string, object> sanitized = SanitizeDict(AsDict(item), allowedKeys);
            if (sanitized != null && sanitized.ContainsKey("id") && sanitized.ContainsKey("title"))
            {
                result.Add(sanitized);
            }
        }
        return result;
    }

    private static ArrayList SanitizeStringList(object raw)
    {
        ArrayList source = AsList(raw);
        var seen = new HashSet<string>();
        var result = new ArrayList();
        if (source == null)
        {
            return result;
        }
        foreach (object item in source)
        {
            string s = item as string;
            if (!string.IsNullOrEmpty(s))
            {
                string trimmed = s.Trim();
                if (trimmed.Length > 0 && seen.Add(trimmed))
                {
                    result.Add(trimmed);
                }
            }
        }
        return result;
    }

    private static readonly Regex BlockStartLineRegex =
        new Regex(@"^/\* PERSISTED_EDITS_START\b[^\r\n]*$", RegexOptions.Multiline);
    private static readonly Regex BlockEndLineRegex =
        new Regex(@"^/\* PERSISTED_EDITS_END \*/[ \t]*$", RegexOptions.Multiline);

    private static bool TryFindEditsBlockRange(string source, out int startIdx, out int endAfterIdx)
    {
        startIdx = -1;
        endAfterIdx = -1;
        MatchCollection endMatches = BlockEndLineRegex.Matches(source);
        if (endMatches.Count == 0)
        {
            return false;
        }
        Match lastEnd = endMatches[endMatches.Count - 1];
        int afterEnd = lastEnd.Index + lastEnd.Length;
        string trailing = source.Substring(afterEnd);
        if (trailing.Trim().Length != 0)
        {
            return false;
        }
        MatchCollection startMatches = BlockStartLineRegex.Matches(source.Substring(0, lastEnd.Index));
        if (startMatches.Count == 0)
        {
            return false;
        }
        Match lastStart = startMatches[startMatches.Count - 1];
        string inner = source.Substring(lastStart.Index, lastEnd.Index - lastStart.Index);
        if (inner.IndexOf("export const PERSISTED_EDITS", StringComparison.Ordinal) < 0)
        {
            return false;
        }
        startIdx = lastStart.Index;
        endAfterIdx = afterEnd;
        return true;
    }

    private static string StripEditsBlock(string source)
    {
        int startIdx;
        int endAfterIdx;
        if (!TryFindEditsBlockRange(source, out startIdx, out endAfterIdx))
        {
            return source;
        }
        return source.Substring(0, startIdx) + source.Substring(endAfterIdx);
    }

    private static HashSet<string> CollectEntryIds(string source)
    {
        var ids = new HashSet<string>();
        Regex pattern = new Regex(@"\bid\s*:\s*[""']([^""']+)[""']");
        foreach (Match match in pattern.Matches(source))
        {
            ids.Add(match.Groups[1].Value);
        }
        return ids;
    }

    private static string BuildEditsBlock(Dictionary<string, object> edits)
    {
        return BlockStart
            + " -- Auto-written by the MultiverseCodex exe when in-app edits change. Do not edit manually. */\n"
            + "export const PERSISTED_EDITS: PersistedEdits = "
            + FormatJson(edits, 0)
            + ";\n"
            + BlockEnd;
    }

    private static string ReplaceEditsBlock(string source, string block)
    {
        int startIdx;
        int endAfterIdx;
        if (TryFindEditsBlockRange(source, out startIdx, out endAfterIdx))
        {
            return source.Substring(0, startIdx) + block + source.Substring(endAfterIdx);
        }
        return source.TrimEnd() + "\n\n" + block + "\n";
    }

    private static string JsonString(string value)
    {
        var sb = new StringBuilder("\"");
        foreach (char c in value)
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\b': sb.Append("\\b"); break;
                case '\f': sb.Append("\\f"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': sb.Append("\\r"); break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < ' ')
                    {
                        sb.Append("\\u");
                        sb.Append(((int)c).ToString("x4"));
                    }
                    else
                    {
                        sb.Append(c);
                    }
                    break;
            }
        }
        sb.Append("\"");
        return sb.ToString();
    }

    private static string FormatJson(object value, int indent)
    {
        var dict = value as Dictionary<string, object>;
        if (dict != null)
        {
            if (dict.Count == 0)
            {
                return "{}";
            }
            string pad = new string(' ', indent + 2);
            var parts = new List<string>();
            foreach (var kv in dict)
            {
                parts.Add(pad + JsonString(kv.Key) + ": " + FormatJson(kv.Value, indent + 2));
            }
            return "{\n" + string.Join(",\n", parts.ToArray()) + "\n" + new string(' ', indent) + "}";
        }
        ArrayList list = AsList(value);
        if (list != null)
        {
            if (list.Count == 0)
            {
                return "[]";
            }
            string pad = new string(' ', indent + 2);
            var parts = new List<string>();
            foreach (object item in list)
            {
                parts.Add(pad + FormatJson(item, indent + 2));
            }
            return "[\n" + string.Join(",\n", parts.ToArray()) + "\n" + new string(' ', indent) + "]";
        }
        if (value is string)
        {
            return JsonString((string)value);
        }
        if (value is bool)
        {
            return (bool)value ? "true" : "false";
        }
        if (value == null)
        {
            return "null";
        }
        if (value is double)
        {
            double d = (double)value;
            if (double.IsNaN(d) || double.IsInfinity(d))
            {
                return "0";
            }
            return d.ToString("G", CultureInfo.InvariantCulture);
        }
        if (value is float)
        {
            float f = (float)value;
            if (float.IsNaN(f) || float.IsInfinity(f))
            {
                return "0";
            }
            return f.ToString("G", CultureInfo.InvariantCulture);
        }
        return Convert.ToString(value, CultureInfo.InvariantCulture);
    }

    private static void WriteSourceFile(string path, string content)
    {
        string tmpPath = path + "." + Process.GetCurrentProcess().Id + "-" + Guid.NewGuid().ToString("N") + ".tmp";
        var utf8NoBom = new UTF8Encoding(false);
        try
        {
            File.WriteAllText(tmpPath, content, utf8NoBom);
            if (File.Exists(path))
            {
                try
                {
                    File.Replace(tmpPath, path, null);
                }
                catch (IOException)
                {
                    File.Copy(tmpPath, path, true);
                }
            }
            else
            {
                File.Move(tmpPath, path);
            }
        }
        catch (UnauthorizedAccessException)
        {
            if (File.Exists(path))
            {
                File.SetAttributes(path, File.GetAttributes(path) & ~FileAttributes.ReadOnly);
                try
                {
                    File.Replace(tmpPath, path, null);
                }
                catch (IOException)
                {
                    File.Copy(tmpPath, path, true);
                }
            }
            else
            {
                File.Move(tmpPath, path);
            }
        }
        finally
        {
            if (File.Exists(tmpPath))
            {
                try { File.Delete(tmpPath); } catch { }
            }
        }
    }

    // Returns null on success, or the reason the payload was refused.
    private static string WriteSourceEdits(byte[] body)
    {
        if (repoRoot == null)
        {
            return "no checkout found: src/data/cyoaGroups.ts does not exist in any folder above the exe";
        }
        if (body == null || body.Length == 0 || body[0] != (byte)'{')
        {
            return "request body is not a JSON object";
        }
        try
        {
            var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
            var payload = serializer.Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(body));
            if (payload == null)
            {
                return "payload could not be parsed as JSON";
            }
            var overrides = SanitizeOverrides(payload.ContainsKey("entryOverrides") ? payload["entryOverrides"] : null);
            var customGroups = SanitizeList(
                payload.ContainsKey("customGroups") ? payload["customGroups"] : null, GroupKeys);
            var customSectionEntries = SanitizeList(
                payload.ContainsKey("customSectionEntries") ? payload["customSectionEntries"] : null, EntryKeys);
            var deletedIds = SanitizeStringList(
                payload.ContainsKey("deletedIds") ? payload["deletedIds"] : null);

            var idsByFile = new Dictionary<string, HashSet<string>>();
            var sources = new Dictionary<string, string>();
            foreach (string name in DataFileNames)
            {
                string path = Path.Combine(repoRoot, "src", "data", name);
                if (!File.Exists(path))
                {
                    continue;
                }
                string source = File.ReadAllText(path);
                sources[name] = source;
                idsByFile[name] = CollectEntryIds(StripEditsBlock(source));
            }

            var buckets = new Dictionary<string, Dictionary<string, object>>();
            foreach (string name in DataFileNames)
            {
                buckets[name] = new Dictionary<string, object>();
            }
            foreach (var kv in overrides)
            {
                string metaTarget = ResolveMetaTarget(kv.Key);
                string target = metaTarget ?? "cyoaGroups.ts";
                if (metaTarget == null)
                {
                    foreach (string name in DataFileNames)
                    {
                        if (idsByFile.ContainsKey(name) && idsByFile[name].Contains(kv.Key))
                        {
                            target = name;
                            break;
                        }
                    }
                }
                buckets[target][kv.Key] = kv.Value;
            }

            foreach (string name in DataFileNames)
            {
                if (!sources.ContainsKey(name))
                {
                    continue;
                }
                var fileEdits = new Dictionary<string, object>
                {
                    { "entryOverrides", buckets[name] },
                    { "customGroups", name == "cyoaGroups.ts" ? customGroups : new ArrayList() },
                    { "customSectionEntries", name == "cyoaGroups.ts" ? customSectionEntries : new ArrayList() },
                    { "deletedIds", name == "cyoaGroups.ts" ? deletedIds : new ArrayList() },
                };
                string next = ReplaceEditsBlock(sources[name], BuildEditsBlock(fileEdits));
                if (next == sources[name])
                {
                    continue;
                }
                WriteSourceFile(Path.Combine(repoRoot, "src", "data", name), next);
            }
            // Accepted payload: mirror the dev middleware, which returns ok even
            // when nothing changed (close-time flushes resend the same edits).
            return null;
        }
        catch (UnauthorizedAccessException ex)
        {
            return "cannot write to src\\data (file read-only or access denied): " + ex.Message;
        }
        catch (IOException ex)
        {
            return "cannot write to src\\data (file in use?): " + ex.Message;
        }
        catch (Exception ex)
        {
            return "save failed: " + ex.GetType().Name + ": " + ex.Message;
        }
    }

    private static string ResolveMetaTarget(string entryId)
    {
        if (entryId.StartsWith("meta-franchise:", StringComparison.Ordinal))
        {
            return "franchiseOrigins.ts";
        }
        if (entryId.StartsWith("meta-power-cat:", StringComparison.Ordinal)
            || entryId.StartsWith("meta-oop-sec:", StringComparison.Ordinal)
            || entryId.StartsWith("meta-setting-cat:", StringComparison.Ordinal))
        {
            return "powersAndSetting.ts";
        }
        if (entryId.StartsWith("meta-section:", StringComparison.Ordinal))
        {
            return "sectionsCatalog.ts";
        }
        if (entryId.StartsWith("meta-group:", StringComparison.Ordinal)
            || entryId.StartsWith("meta-chapter:", StringComparison.Ordinal)
            || entryId.StartsWith("meta-comp-mod:", StringComparison.Ordinal))
        {
            return "cyoaGroups.ts";
        }
        return null;
    }

    private static void SendJson(NetworkStream stream, int status, Dictionary<string, object> payload)
    {
        WriteResponse(stream, status, "application/json", Encoding.UTF8.GetBytes(FormatJson(payload, 0) + "\n"));
    }

    private static void SendJsonError(NetworkStream stream, int status, string message)
    {
        var payload = new Dictionary<string, object>
        {
            { "ok", false },
            { "error", message }
        };
        SendJson(stream, status, payload);
    }

    private static string GetImagesDir()
    {
        if (repoRoot == null)
        {
            return null;
        }
        return Path.Combine(repoRoot, "src", "data", "images");
    }

    private static string GetQueryParam(string queryString, string key)
    {
        if (string.IsNullOrEmpty(queryString))
        {
            return null;
        }
        string[] pairs = queryString.Split('&');
        foreach (string pair in pairs)
        {
            if (pair.Length == 0)
            {
                continue;
            }
            int eq = pair.IndexOf('=');
            string rawKey = eq >= 0 ? pair.Substring(0, eq) : pair;
            string rawVal = eq >= 0 ? pair.Substring(eq + 1) : "";
            string decodedKey = Uri.UnescapeDataString(rawKey);
            if (string.Equals(decodedKey, key, StringComparison.Ordinal))
            {
                return Uri.UnescapeDataString(rawVal);
            }
        }
        return null;
    }

    private static bool IsValidEntryId(object value)
    {
        string s = value as string;
        if (s == null)
        {
            return false;
        }
        return s.Trim().Length > 0 && s.Length <= 200;
    }

    private static bool IsSafeImageFilename(object value)
    {
        string s = value as string;
        if (string.IsNullOrEmpty(s))
        {
            return false;
        }
        return SafeFilenameRegex.IsMatch(s);
    }

    private static bool IsSafeHttpUrl(object value)
    {
        string s = value as string;
        if (s == null)
        {
            return false;
        }
        string trimmed = s.Trim();
        if (trimmed.Length == 0 || trimmed.Length > 2048)
        {
            return false;
        }
        Uri parsed;
        if (!Uri.TryCreate(trimmed, UriKind.Absolute, out parsed))
        {
            return false;
        }
        return parsed.Scheme == Uri.UriSchemeHttp || parsed.Scheme == Uri.UriSchemeHttps;
    }

    private static double ClampFocal(object value)
    {
        if (value == null)
        {
            return 50;
        }
        double num;
        if (value is int) num = (int)value;
        else if (value is long) num = (long)value;
        else if (value is decimal) num = (double)(decimal)value;
        else if (value is double) num = (double)value;
        else if (value is float) num = (float)value;
        else if (value is string)
        {
            if (!double.TryParse((string)value, NumberStyles.Float, CultureInfo.InvariantCulture, out num))
            {
                return 50;
            }
        }
        else
        {
            try
            {
                num = Convert.ToDouble(value, CultureInfo.InvariantCulture);
            }
            catch
            {
                return 50;
            }
        }
        if (double.IsNaN(num) || double.IsInfinity(num))
        {
            return 50;
        }
        if (num < 0) return 0;
        if (num > 100) return 100;
        return num;
    }

    private static string MimeToExt(string mimeType)
    {
        if (string.Equals(mimeType, "image/webp", StringComparison.OrdinalIgnoreCase)) return ".webp";
        if (string.Equals(mimeType, "image/jpeg", StringComparison.OrdinalIgnoreCase)) return ".jpg";
        if (string.Equals(mimeType, "image/png", StringComparison.OrdinalIgnoreCase)) return ".png";
        return null;
    }

    private static string ExtToMime(string ext)
    {
        if (string.Equals(ext, ".webp", StringComparison.OrdinalIgnoreCase)) return "image/webp";
        if (string.Equals(ext, ".jpg", StringComparison.OrdinalIgnoreCase)) return "image/jpeg";
        if (string.Equals(ext, ".png", StringComparison.OrdinalIgnoreCase)) return "image/png";
        return "application/octet-stream";
    }

    private static bool VerifyImageMagicBytes(byte[] buffer, string mimeType)
    {
        if (buffer == null || buffer.Length < 12)
        {
            return false;
        }
        if (string.Equals(mimeType, "image/png", StringComparison.OrdinalIgnoreCase))
        {
            return buffer[0] == 0x89
                && buffer[1] == 0x50
                && buffer[2] == 0x4E
                && buffer[3] == 0x47
                && buffer[4] == 0x0D
                && buffer[5] == 0x0A
                && buffer[6] == 0x1A
                && buffer[7] == 0x0A;
        }
        if (string.Equals(mimeType, "image/jpeg", StringComparison.OrdinalIgnoreCase))
        {
            return buffer[0] == 0xFF
                && buffer[1] == 0xD8
                && buffer[2] == 0xFF;
        }
        if (string.Equals(mimeType, "image/webp", StringComparison.OrdinalIgnoreCase))
        {
            return buffer[0] == (byte)'R'
                && buffer[1] == (byte)'I'
                && buffer[2] == (byte)'F'
                && buffer[3] == (byte)'F'
                && buffer[8] == (byte)'W'
                && buffer[9] == (byte)'E'
                && buffer[10] == (byte)'B'
                && buffer[11] == (byte)'P';
        }
        return false;
    }

    private static string ComputeSha256HexPrefix(string input)
    {
        using (SHA256 sha = SHA256.Create())
        {
            byte[] hash = sha.ComputeHash(Encoding.UTF8.GetBytes(input));
            StringBuilder sb = new StringBuilder(8);
            for (int i = 0; i < 4; i++)
            {
                sb.Append(hash[i].ToString("x2", CultureInfo.InvariantCulture));
            }
            return sb.ToString();
        }
    }

    private static string SanitizeImageEntryFilename(string entryId, string ext)
    {
        if (ext != ".webp" && ext != ".jpg" && ext != ".png")
        {
            throw new InvalidOperationException("Unsupported image extension");
        }
        string trimmed = entryId.Trim();
        if (trimmed.Length == 0)
        {
            throw new InvalidOperationException("Empty entryId");
        }
        if (SimpleIdRegex.IsMatch(trimmed))
        {
            return trimmed + ext;
        }
        string slug = Regex.Replace(trimmed, @"[^A-Za-z0-9_-]+", "-").Trim('-');
        if (slug.Length > 48)
        {
            slug = slug.Substring(0, 48);
        }
        if (slug.Length == 0)
        {
            slug = "card";
        }
        return slug + "-" + ComputeSha256HexPrefix(trimmed) + ext;
    }

    private static string ResolveConfinedImagePath(string baseDir, string filename)
    {
        if (string.IsNullOrEmpty(baseDir) || !IsSafeImageFilename(filename))
        {
            return null;
        }
        string normalizedBase = Path.GetFullPath(baseDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string baseWithSep = normalizedBase + Path.DirectorySeparatorChar;
        string resolved = Path.GetFullPath(Path.Combine(normalizedBase, filename));
        if (!resolved.StartsWith(baseWithSep, StringComparison.OrdinalIgnoreCase))
        {
            return null;
        }
        return resolved;
    }

    private static string FormatUtcIso(DateTime utcTime)
    {
        return utcTime.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ", CultureInfo.InvariantCulture);
    }

    private static Dictionary<string, object> ShapeManifest(object raw)
    {
        var entries = new Dictionary<string, object>();
        var result = new Dictionary<string, object>
        {
            { "version", 1 },
            { "entries", entries }
        };
        var rawDict = AsDict(raw);
        if (rawDict == null || !rawDict.ContainsKey("entries"))
        {
            return result;
        }
        var rawEntries = AsDict(rawDict["entries"]);
        if (rawEntries == null)
        {
            return result;
        }
        foreach (var kv in rawEntries)
        {
            if (!IsValidEntryId(kv.Key))
            {
                continue;
            }
            var item = AsDict(kv.Value);
            if (item == null)
            {
                continue;
            }
            string updatedAt = EpochIso;
            if (item.ContainsKey("updatedAt") && item["updatedAt"] is string && ((string)item["updatedAt"]).Length > 0)
            {
                updatedAt = (string)item["updatedAt"];
            }
            double focalX = ClampFocal(item.ContainsKey("focalX") ? item["focalX"] : null);
            double focalY = ClampFocal(item.ContainsKey("focalY") ? item["focalY"] : null);
            string mode = item.ContainsKey("mode") ? item["mode"] as string : null;
            if (mode == "file" && item.ContainsKey("filename") && IsSafeImageFilename(item["filename"]))
            {
                entries[kv.Key] = new Dictionary<string, object>
                {
                    { "entryId", kv.Key },
                    { "mode", "file" },
                    { "filename", (string)item["filename"] },
                    { "focalX", focalX },
                    { "focalY", focalY },
                    { "updatedAt", updatedAt }
                };
            }
            else if (mode == "url" && item.ContainsKey("url") && IsSafeHttpUrl(item["url"]))
            {
                entries[kv.Key] = new Dictionary<string, object>
                {
                    { "entryId", kv.Key },
                    { "mode", "url" },
                    { "url", ((string)item["url"]).Trim() },
                    { "focalX", focalX },
                    { "focalY", focalY },
                    { "updatedAt", updatedAt }
                };
            }
        }
        return result;
    }

    private static void ReconcileDiskImagesIntoManifest(Dictionary<string, object> manifest, string imagesDir)
    {
        var entries = (Dictionary<string, object>)manifest["entries"];
        var referenced = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (var kv in entries)
        {
            var entry = AsDict(kv.Value);
            if (entry != null
                && entry.ContainsKey("mode") && (entry["mode"] as string) == "file"
                && entry.ContainsKey("filename") && entry["filename"] is string)
            {
                referenced.Add((string)entry["filename"]);
            }
        }
        string[] files;
        try
        {
            files = Directory.GetFiles(imagesDir);
        }
        catch
        {
            return;
        }
        foreach (string fullPath in files)
        {
            string filename = Path.GetFileName(fullPath);
            if (!IsSafeImageFilename(filename) || referenced.Contains(filename))
            {
                continue;
            }
            string entryId = Path.GetFileNameWithoutExtension(filename);
            if (!IsValidEntryId(entryId) || entries.ContainsKey(entryId))
            {
                continue;
            }
            string resolved = ResolveConfinedImagePath(imagesDir, filename);
            if (resolved == null)
            {
                continue;
            }
            string updatedAt = EpochIso;
            try
            {
                updatedAt = FormatUtcIso(File.GetLastWriteTimeUtc(resolved));
            }
            catch
            {
            }
            entries[entryId] = new Dictionary<string, object>
            {
                { "entryId", entryId },
                { "mode", "file" },
                { "filename", filename },
                { "focalX", 50.0 },
                { "focalY", 50.0 },
                { "updatedAt", updatedAt }
            };
        }
    }

    private static Dictionary<string, object> ReadImageManifest(string imagesDir)
    {
        Directory.CreateDirectory(imagesDir);
        string normalizedBase = Path.GetFullPath(imagesDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string manifestPath = Path.GetFullPath(Path.Combine(normalizedBase, ImagesManifestFilename));
        Dictionary<string, object> manifest = ShapeManifest(null);
        if (manifestPath.StartsWith(normalizedBase + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase)
            && File.Exists(manifestPath))
        {
            try
            {
                string rawJson = File.ReadAllText(manifestPath, Encoding.UTF8);
                var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
                object parsed = serializer.DeserializeObject(rawJson);
                manifest = ShapeManifest(parsed);
            }
            catch
            {
                manifest = ShapeManifest(null);
            }
        }
        ReconcileDiskImagesIntoManifest(manifest, imagesDir);
        return manifest;
    }

    private static void WriteImageManifest(Dictionary<string, object> manifest, string imagesDir)
    {
        Directory.CreateDirectory(imagesDir);
        string normalizedBase = Path.GetFullPath(imagesDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
        string baseWithSep = normalizedBase + Path.DirectorySeparatorChar;
        string manifestPath = Path.GetFullPath(Path.Combine(normalizedBase, ImagesManifestFilename));
        if (!manifestPath.StartsWith(baseWithSep, StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("Manifest path escaped images directory");
        }
        Dictionary<string, object> clean = ShapeManifest(manifest);
        WriteSourceFile(manifestPath, FormatJson(clean, 0) + "\n");
    }

    private static void WriteBinaryFileAtomic(string path, byte[] data)
    {
        string tmpPath = path + ".tmp";
        try
        {
            File.WriteAllBytes(tmpPath, data);
            if (File.Exists(path))
            {
                try
                {
                    File.Replace(tmpPath, path, null);
                }
                catch (IOException)
                {
                    File.Copy(tmpPath, path, true);
                }
            }
            else
            {
                File.Move(tmpPath, path);
            }
        }
        catch (UnauthorizedAccessException)
        {
            if (File.Exists(path))
            {
                File.SetAttributes(path, File.GetAttributes(path) & ~FileAttributes.ReadOnly);
                try
                {
                    File.Replace(tmpPath, path, null);
                }
                catch (IOException)
                {
                    File.Copy(tmpPath, path, true);
                }
            }
            else
            {
                File.Move(tmpPath, path);
            }
        }
        finally
        {
            if (File.Exists(tmpPath))
            {
                try { File.Delete(tmpPath); } catch { }
            }
        }
    }

    private static void RemoveConfinedFileIfExists(string filename, string imagesDir)
    {
        if (string.IsNullOrEmpty(filename))
        {
            return;
        }
        string target = ResolveConfinedImagePath(imagesDir, filename);
        if (target != null && File.Exists(target))
        {
            try
            {
                File.Delete(target);
            }
            catch (UnauthorizedAccessException)
            {
                File.SetAttributes(target, File.GetAttributes(target) & ~FileAttributes.ReadOnly);
                File.Delete(target);
            }
        }
    }

    private static void HandleGetImagesManifest(NetworkStream stream)
    {
        string imagesDir = GetImagesDir();
        if (imagesDir == null)
        {
            Log("images manifest unavailable: no checkout found");
            SendJsonError(stream, 404, "no checkout found");
            return;
        }
        byte[] jsonBytes;
        try
        {
            lock (ImagesLock)
            {
                var manifest = ReadImageManifest(imagesDir);
                var payload = new Dictionary<string, object>
                {
                    { "ok", true },
                    { "manifest", manifest }
                };
                jsonBytes = Encoding.UTF8.GetBytes(FormatJson(payload, 0) + "\n");
            }
        }
        catch (Exception ex)
        {
            Log("images manifest read failed: " + ex.GetType().Name + ": " + ex.Message);
            SendJsonError(stream, 500, "Failed to read image manifest");
            return;
        }
        WriteResponse(stream, 200, "application/json", jsonBytes);
    }

    private static void HandleGetImageFile(NetworkStream stream, string rawFilename)
    {
        string filename;
        try
        {
            filename = Uri.UnescapeDataString(rawFilename);
        }
        catch (UriFormatException)
        {
            SendJsonError(stream, 400, "Invalid filename encoding");
            return;
        }
        if (!IsSafeImageFilename(filename))
        {
            SendJsonError(stream, 400, "Invalid image filename");
            return;
        }
        string imagesDir = GetImagesDir();
        if (imagesDir == null)
        {
            SendJsonError(stream, 404, "no checkout found");
            return;
        }
        string target = ResolveConfinedImagePath(imagesDir, filename);
        if (target == null)
        {
            SendJsonError(stream, 404, "Image not found");
            return;
        }
        byte[] bytes;
        try
        {
            lock (ImagesLock)
            {
                if (!File.Exists(target))
                {
                    SendJsonError(stream, 404, "Image not found");
                    return;
                }
                bytes = File.ReadAllBytes(target);
            }
        }
        catch (Exception ex)
        {
            Log("image read failed (" + filename + "): " + ex.GetType().Name + ": " + ex.Message);
            SendJsonError(stream, 500, "Failed to read image file");
            return;
        }
        WriteResponse(stream, 200, ExtToMime(Path.GetExtension(filename)), bytes, true);
    }

    private static void HandlePostImage(NetworkStream stream, string[] headerLines, string header, ref bool bodyConsumed)
    {
        if (!IsSameOriginRequest(headerLines))
        {
            Log("image save rejected: cross-origin request");
            DrainRequestBody(stream, header, ref bodyConsumed);
            SendJsonError(stream, 403, "cross-origin request rejected");
            return;
        }
        string imagesDir = GetImagesDir();
        if (imagesDir == null)
        {
            Log("image save unavailable: no checkout found");
            DrainRequestBody(stream, header, ref bodyConsumed);
            SendJsonError(stream, 500, "no checkout found: src/data/cyoaGroups.ts does not exist in any folder above the exe");
            return;
        }
        long length = GetContentLength(header);
        if (length > MaxBodyBytes)
        {
            DrainRequestBody(stream, header, ref bodyConsumed);
            SendJsonError(stream, 413, "Request body exceeds 8 MB limit");
            return;
        }
        SendContinueIfExpected(stream, headerLines);
        byte[] body = ReadBody(stream, (int)length);
        bodyConsumed = true;
        if (body == null || body.Length == 0)
        {
            SendJsonError(stream, 400, "Request body missing");
            return;
        }
        try
        {
            var serializer = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
            Dictionary<string, object> payload;
            try
            {
                payload = serializer.Deserialize<Dictionary<string, object>>(Encoding.UTF8.GetString(body));
            }
            catch
            {
                SendJsonError(stream, 400, "Payload could not be parsed as JSON");
                return;
            }
            if (payload == null)
            {
                SendJsonError(stream, 400, "Payload could not be parsed as JSON");
                return;
            }
            if (!payload.ContainsKey("entryId") || !IsValidEntryId(payload["entryId"]))
            {
                SendJsonError(stream, 400, "Invalid entryId");
                return;
            }
            string entryId = (string)payload["entryId"];
            string mode = payload.ContainsKey("mode") ? payload["mode"] as string : null;
            double focalX = ClampFocal(payload.ContainsKey("focalX") ? payload["focalX"] : null);
            double focalY = ClampFocal(payload.ContainsKey("focalY") ? payload["focalY"] : null);
            string updatedAt = FormatUtcIso(DateTime.UtcNow);

            if (mode == "url")
            {
                if (!payload.ContainsKey("url") || !IsSafeHttpUrl(payload["url"]))
                {
                    SendJsonError(stream, 400, "Only http:// and https:// image URLs are allowed");
                    return;
                }
                string cleanUrl = ((string)payload["url"]).Trim();
                byte[] urlRespBytes;
                lock (ImagesLock)
                {
                    var manifest = ReadImageManifest(imagesDir);
                    var entries = (Dictionary<string, object>)manifest["entries"];
                    string previousFilename = null;
                    if (entries.ContainsKey(entryId))
                    {
                        var existing = AsDict(entries[entryId]);
                        if (existing != null
                            && existing.ContainsKey("mode") && (existing["mode"] as string) == "file"
                            && existing.ContainsKey("filename") && existing["filename"] is string)
                        {
                            previousFilename = (string)existing["filename"];
                        }
                    }
                    var entry = new Dictionary<string, object>
                    {
                        { "entryId", entryId },
                        { "mode", "url" },
                        { "url", cleanUrl },
                        { "focalX", focalX },
                        { "focalY", focalY },
                        { "updatedAt", updatedAt }
                    };
                    entries[entryId] = entry;
                    WriteImageManifest(manifest, imagesDir);
                    RemoveConfinedFileIfExists(previousFilename, imagesDir);
                    urlRespBytes = Encoding.UTF8.GetBytes(FormatJson(new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "entry", entry }
                    }, 0) + "\n");
                }
                Log("image url saved: " + entryId);
                WriteResponse(stream, 200, "application/json", urlRespBytes);
                return;
            }

            if (mode == "blob")
            {
                string mimeType = payload.ContainsKey("mimeType") ? payload["mimeType"] as string : null;
                string ext = MimeToExt(mimeType);
                if (ext == null)
                {
                    SendJsonError(stream, 400, "Unsupported image type (use WebP, JPEG, or PNG)");
                    return;
                }
                string dataBase64 = payload.ContainsKey("dataBase64") ? payload["dataBase64"] as string : null;
                if (string.IsNullOrEmpty(dataBase64))
                {
                    SendJsonError(stream, 400, "Missing image data");
                    return;
                }
                byte[] imageBytes;
                try
                {
                    imageBytes = Convert.FromBase64String(dataBase64.Trim());
                }
                catch (FormatException)
                {
                    SendJsonError(stream, 400, "Invalid base64 image data");
                    return;
                }
                if (imageBytes.Length == 0)
                {
                    SendJsonError(stream, 400, "Image data is empty");
                    return;
                }
                if (imageBytes.Length > MaxImageUploadBytes)
                {
                    SendJsonError(stream, 413, "Image exceeds 5 MB limit");
                    return;
                }
                if (!VerifyImageMagicBytes(imageBytes, mimeType))
                {
                    SendJsonError(stream, 400, "File content does not match the declared image type");
                    return;
                }

                string filename = SanitizeImageEntryFilename(entryId, ext);
                string target = ResolveConfinedImagePath(imagesDir, filename);
                if (target == null)
                {
                    SendJsonError(stream, 400, "Invalid target image filename");
                    return;
                }

                byte[] blobRespBytes;
                lock (ImagesLock)
                {
                    Directory.CreateDirectory(imagesDir);
                    var manifest = ReadImageManifest(imagesDir);
                    var entries = (Dictionary<string, object>)manifest["entries"];
                    string previousFilename = null;
                    if (entries.ContainsKey(entryId))
                    {
                        var existing = AsDict(entries[entryId]);
                        if (existing != null
                            && existing.ContainsKey("mode") && (existing["mode"] as string) == "file"
                            && existing.ContainsKey("filename") && existing["filename"] is string)
                        {
                            previousFilename = (string)existing["filename"];
                        }
                    }

                    WriteBinaryFileAtomic(target, imageBytes);

                    var entry = new Dictionary<string, object>
                    {
                        { "entryId", entryId },
                        { "mode", "file" },
                        { "filename", filename },
                        { "focalX", focalX },
                        { "focalY", focalY },
                        { "updatedAt", updatedAt }
                    };
                    entries[entryId] = entry;
                    WriteImageManifest(manifest, imagesDir);
                    if (!string.IsNullOrEmpty(previousFilename)
                        && !string.Equals(previousFilename, filename, StringComparison.OrdinalIgnoreCase))
                    {
                        RemoveConfinedFileIfExists(previousFilename, imagesDir);
                    }
                    blobRespBytes = Encoding.UTF8.GetBytes(FormatJson(new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "entry", entry }
                    }, 0) + "\n");
                }
                Log("image saved: " + filename + " (" + imageBytes.Length + " bytes)");
                WriteResponse(stream, 200, "application/json", blobRespBytes);
                return;
            }

            SendJsonError(stream, 400, "Invalid mode");
        }
        catch (UnauthorizedAccessException ex)
        {
            Log("image save denied: " + ex.Message);
            SendJsonError(stream, 500, "cannot write to src\\data\\images (file read-only or access denied): " + ex.Message);
        }
        catch (IOException ex)
        {
            Log("image save io error: " + ex.Message);
            SendJsonError(stream, 500, "cannot write to src\\data\\images (file in use?): " + ex.Message);
        }
        catch (Exception ex)
        {
            Log("image save failed: " + ex.GetType().Name + ": " + ex.Message);
            SendJsonError(stream, 500, "Image save failed: " + ex.Message);
        }
    }

    private static void HandleDeleteImage(NetworkStream stream, string[] headerLines, string queryString)
    {
        if (!IsSameOriginRequest(headerLines))
        {
            Log("image delete rejected: cross-origin request");
            SendJsonError(stream, 403, "cross-origin request rejected");
            return;
        }
        string imagesDir = GetImagesDir();
        if (imagesDir == null)
        {
            Log("image delete unavailable: no checkout found");
            SendJsonError(stream, 500, "no checkout found: src/data/cyoaGroups.ts does not exist in any folder above the exe");
            return;
        }
        string entryId;
        try
        {
            entryId = GetQueryParam(queryString, "entryId");
        }
        catch (UriFormatException)
        {
            SendJsonError(stream, 400, "Invalid entryId encoding");
            return;
        }
        if (!IsValidEntryId(entryId))
        {
            SendJsonError(stream, 400, "Invalid entryId");
            return;
        }
        try
        {
            bool deleted = false;
            byte[] delRespBytes;
            lock (ImagesLock)
            {
                var manifest = ReadImageManifest(imagesDir);
                var entries = (Dictionary<string, object>)manifest["entries"];
                string previousFilename = null;
                if (entries.ContainsKey(entryId))
                {
                    var existing = AsDict(entries[entryId]);
                    if (existing != null
                        && existing.ContainsKey("mode") && (existing["mode"] as string) == "file"
                        && existing.ContainsKey("filename") && existing["filename"] is string)
                    {
                        previousFilename = (string)existing["filename"];
                    }
                    entries.Remove(entryId);
                    deleted = true;
                }
                WriteImageManifest(manifest, imagesDir);
                RemoveConfinedFileIfExists(previousFilename, imagesDir);
                delRespBytes = Encoding.UTF8.GetBytes(FormatJson(new Dictionary<string, object>
                {
                    { "ok", true },
                    { "deleted", deleted }
                }, 0) + "\n");
            }
            Log("image deleted: " + entryId + " (existed=" + deleted + ")");
            WriteResponse(stream, 200, "application/json", delRespBytes);
        }
        catch (UnauthorizedAccessException ex)
        {
            Log("image delete denied: " + ex.Message);
            SendJsonError(stream, 500, "cannot update src\\data\\images (file read-only or access denied): " + ex.Message);
        }
        catch (IOException ex)
        {
            Log("image delete io error: " + ex.Message);
            SendJsonError(stream, 500, "cannot update src\\data\\images (file in use?): " + ex.Message);
        }
        catch (Exception ex)
        {
            Log("image delete failed: " + ex.GetType().Name + ": " + ex.Message);
            SendJsonError(stream, 500, "Image delete failed: " + ex.Message);
        }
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
        return Encoding.UTF8.GetBytes("{\"entryOverrides\":{},\"customGroups\":[],\"customSectionEntries\":[],\"deletedIds\":[]}");
    }
}
'@

Set-Content -Path $TempCs -Value $LauncherCode -Encoding UTF8

$CscLog = & $CscPath `
  /nologo `
  /target:winexe `
  /optimize+ `
  "/out:$ExePath" `
  "/resource:$HtmlPath,app.html" `
  "/r:System.Web.Extensions.dll" `
  $TempCs 2>&1
if ($LASTEXITCODE -ne 0) {
  $CscLog | ForEach-Object { Write-Host $_ }
  Remove-Item -Path $TempCs -Force -ErrorAction SilentlyContinue
  throw "csc.exe failed with exit code $LASTEXITCODE; the previous dist\MultiverseCodex.exe (if any) was left untouched."
}
if ($CscLog) { $CscLog | ForEach-Object { Write-Host $_ } }

Remove-Item -Path $TempCs -Force -ErrorAction SilentlyContinue

if (-not (Test-Path $ExePath)) {
  throw 'Failed to compile MultiverseCodex.exe'
}

Write-Host 'Created standalone offline executable: dist\MultiverseCodex.exe'
Write-Host 'In-app edits write back into src\data\*.ts PERSISTED_EDITS blocks (exe must run from this checkout); otherwise edits persist in app localStorage.'
