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
  $NewerSource = Get-ChildItem -Path (Join-Path $RootDir 'src'), (Join-Path $RootDir 'index.html'), (Join-Path $RootDir 'vite.config.ts') -Recurse -File -ErrorAction SilentlyContinue |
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
using System.IO;
using System.Collections;
using System.Collections.Generic;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading;
using System.Web.Script.Serialization;

// Launcher for the offline Multiverse Codex bundle.
//
// It unpacks the embedded single-file HTML and serves it on a loopback-only
// HTTP server (127.0.0.1, fixed port):
//   GET  /                  -> embedded offline bundle
//   GET  /codex-edits.json  -> legacy sidecar, read-only (old builds stored
//                              edits here; the app migrates it into
//                              localStorage once and never writes it again)
//   POST /__codex-save      -> writes the in-app edits back into the repo's
//                              src/data/*.ts PERSISTED_EDITS blocks, the same
//                              way the Vite dev server does (the exe must run
//                              from a checkout for a src/data folder to exist)
//   GET  /__codex-ping      -> app heartbeat (open tab)
//   POST /__codex-shutdown  -> app close beacon; the server exits once no
//                              heartbeat has been seen for 5 seconds
// With Edge installed the app opens in an Edge --app window; otherwise it
// opens in the default browser (e.g. Firefox) over the loopback server —
// never file://, which would leave the app without its save endpoint.
// When the app runs with localStorage as its only persistence layer (no
// src/data folder found), the POST is refused and localStorage keeps the
// edits until the next write-capable launch.
internal static class Program
{
    private const int MaxBodyBytes = 8 * 1024 * 1024;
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
        "cpDelta", "maxRank", "rankLabels",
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
                // Keep this process (and its loopback server) alive while the
                // app window is open: exit when the Edge process exits, or on
                // the 5s request quiet period if Edge lingers in the
                // background after the window closes.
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

        if (browser != null && !browser.WaitForExit(3000))
        {
            // The handle may be the real browser process or an already-running
            // browser that outlives the app tab: exit when it exits, or on the
            // 5s request quiet period, whichever comes first.
            WaitForAppExit(browser);
            return;
        }

        // The launch handed off to an already-running browser instance (the
        // stub process exited) or the launch failed: keep serving until the
        // app goes quiet (heartbeats from any still-open tab cancel the
        // exit), or 24h.
        WaitForAppClose();
    }

    private static DateTime lastRequestUtc = DateTime.UtcNow;

    private static void WaitForAppClose()
    {
        DateTime deadline = DateTime.UtcNow.AddHours(24);
        while (DateTime.UtcNow < deadline)
        {
            if ((DateTime.UtcNow - lastRequestUtc).TotalSeconds >= 5)
            {
                return;
            }
            Thread.Sleep(250);
        }
    }

    // Returns once the launched browser process has exited, or once no request
    // (heartbeat, save, or shutdown beacon) has arrived for 5 seconds —
    // whichever comes first. A browser process can outlive the app window
    // (background Edge processes, a launch handed off to an already-running
    // browser), and heartbeats stop as soon as every app tab is closed, so
    // either condition means the app is gone.
    private static void WaitForAppExit(Process browserProcess)
    {
        DateTime deadline = DateTime.UtcNow.AddHours(24);
        while (DateTime.UtcNow < deadline)
        {
            try
            {
                if (browserProcess != null && browserProcess.HasExited)
                {
                    return;
                }
            }
            catch
            {
                return;
            }
            if ((DateTime.UtcNow - lastRequestUtc).TotalSeconds >= 5)
            {
                return;
            }
            Thread.Sleep(250);
        }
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
            lastRequestUtc = DateTime.UtcNow;

            if (method == "GET" && (path == "/" || path == "/index.html"))
            {
                WriteResponse(stream, 200, "text/html; charset=utf-8", htmlBytes);
            }
            else if (method == "GET" && path == "/codex-edits.json")
            {
                WriteResponse(stream, 200, "application/json", ReadEditsFile());
            }
            else if (method == "POST" && path == "/__codex-shutdown")
            {
                if (!IsSameOriginRequest(headerLines))
                {
                    WriteResponse(stream, 403, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"cross-origin request rejected\"}"));
                    return;
                }
                WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
            }
            else if (method == "GET" && path == "/__codex-ping")
            {
                WriteResponse(stream, 200, "application/json", Encoding.UTF8.GetBytes("{\"ok\":true}"));
            }
            else if (method == "POST" && path == "/__codex-save")
            {
                if (!IsSameOriginRequest(headerLines))
                {
                    Log("save rejected: cross-origin request");
                    WriteResponse(stream, 403, "application/json", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"cross-origin request rejected\"}"));
                    return;
                }
                int length = GetContentLength(header);
                byte[] body = ReadBody(stream, length);
                string error = body == null ? "request body missing" : WriteSourceEdits(body);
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
        return string.Equals(originUri.Authority, hostHeader, StringComparison.OrdinalIgnoreCase);
    }

    private static int GetContentLength(string header)
    {
        string[] lines = header.Split(new string[] { "\r\n" }, StringSplitOptions.RemoveEmptyEntries);
        string raw = GetHeaderValue(lines, "Content-Length");
        int value;
        if (!string.IsNullOrEmpty(raw) && int.TryParse(raw, out value))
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
        string statusText = status == 200 ? "OK" : (status == 400 ? "Bad Request" : (status == 403 ? "Forbidden" : (status == 500 ? "Internal Server Error" : "Not Found")));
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

    // Walks up from the exe looking for a src/data/cyoaGroups.ts checkout.
    private static void Log(string message)
    {
        try
        {
            string exePath = Assembly.GetExecutingAssembly().Location;
            string logPath = Path.Combine(Path.GetDirectoryName(exePath), "MultiverseCodex.log");
            File.AppendAllText(
                logPath,
                DateTime.UtcNow.ToString("yyyy-MM-dd HH:mm:ss") + " " + message + Environment.NewLine);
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

    private static string StripEditsBlock(string source)
    {
        int startIdx = source.IndexOf(BlockStart, StringComparison.Ordinal);
        int endIdx = source.IndexOf(BlockEnd, StringComparison.Ordinal);
        if (startIdx < 0 || endIdx < 0 || endIdx <= startIdx)
        {
            return source;
        }
        return source.Substring(0, startIdx) + source.Substring(endIdx + BlockEnd.Length);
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
        int startIdx = source.IndexOf(BlockStart, StringComparison.Ordinal);
        int endIdx = source.IndexOf(BlockEnd, StringComparison.Ordinal);
        if (startIdx >= 0 && endIdx >= 0 && endIdx > startIdx)
        {
            return source.Substring(0, startIdx) + block + source.Substring(endIdx + BlockEnd.Length);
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
        return Convert.ToString(value);
    }

    private static void WriteSourceFile(string path, string content)
    {
        string tmpPath = path + ".tmp";
        var utf8NoBom = new UTF8Encoding(false);
        try
        {
            File.WriteAllText(tmpPath, content, utf8NoBom);
            if (File.Exists(path))
            {
                File.Replace(tmpPath, path, null);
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
                File.Replace(tmpPath, path, null);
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
                string target = "cyoaGroups.ts";
                foreach (string name in DataFileNames)
                {
                    if (idsByFile.ContainsKey(name) && idsByFile[name].Contains(kv.Key))
                    {
                        target = name;
                        break;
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
