# Small local web server for the game (no installation needed). Close the window to stop it.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$l = $null
foreach ($port in 8350..8360) {
  try { $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$port/"); $l.Start(); break } catch { $l = $null }
}
if (-not $l) { Write-Host "No free port found."; exit 1 }
$url = "http://localhost:$port/"
Write-Host "Tokat City: $url"
Write-Host "Kapatmak icin bu pencereyi kapat."
if (-not $env:TOKAT_NOBROWSER) { Start-Process $url }
$types = @{ ".html"="text/html; charset=utf-8"; ".js"="text/javascript; charset=utf-8"; ".png"="image/png"; ".jpg"="image/jpeg"; ".bin"="application/octet-stream" }
$full = [IO.Path]::GetFullPath($root + [IO.Path]::DirectorySeparatorChar)
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart("/")
    if ($p -eq "") { $p = "index.html" }
    $f = [IO.Path]::GetFullPath([IO.Path]::Combine($full, $p))
    if ($f.StartsWith($full) -and [IO.File]::Exists($f)) {
      $t = $types[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { $t = "application/octet-stream" }
      $b = [IO.File]::ReadAllBytes($f)
      $c.Response.ContentType = $t; $c.Response.ContentLength64 = $b.Length
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { } finally { try { $c.Response.Close() } catch { } }
}
