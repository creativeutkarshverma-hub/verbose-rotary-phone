# PowerShell Static File Web Server
# Serves files from the directory of this script on http://localhost:8080/

$port = 8080
$root = Get-Location
$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Start()
Write-Output "PowerShell Web Server started on http://localhost:$port/"
Write-Output "Press Ctrl+C in terminal or terminate the task to stop."

try {
    while ($listener.IsListening) {
        $context = $listener.GetContext()
        $request = $context.Request
        $response = $context.Response

        $urlPath = $request.Url.LocalPath
        # URL decode path to handle spaces in folder names correctly
        $urlPath = [System.Uri]::UnescapeDataString($urlPath)
        
        if ($urlPath -eq "/") {
            $urlPath = "/index.html"
        }
        
        # Resolve full path relative to workspace root
        $relativePath = $urlPath.TrimStart('/')
        $filePath = [System.IO.Path]::Combine($root, $relativePath)
        
        if (Test-Path $filePath -PathType Leaf) {
            $bytes = [System.IO.File]::ReadAllBytes($filePath)
            
            $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
            $contentType = "application/octet-stream"
            if ($ext -eq ".html") { $contentType = "text/html; charset=utf-8" }
            elseif ($ext -eq ".css") { $contentType = "text/css" }
            elseif ($ext -eq ".js") { $contentType = "application/javascript" }
            elseif ($ext -eq ".png") { $contentType = "image/png" }
            elseif ($ext -eq ".jpg" -or $ext -eq ".jpeg") { $contentType = "image/jpeg" }
            elseif ($ext -eq ".webp") { $contentType = "image/webp" }
            elseif ($ext -eq ".svg") { $contentType = "image/svg+xml" }
            
            $response.ContentType = $contentType
            $response.ContentLength64 = $bytes.Length
            $response.OutputStream.Write($bytes, 0, $bytes.Length)
        } else {
            $response.StatusCode = 404
            $errText = "404 Not Found: $urlPath"
            $errBytes = [System.Text.Encoding]::UTF8.GetBytes($errText)
            $response.ContentType = "text/plain"
            $response.ContentLength64 = $errBytes.Length
            $response.OutputStream.Write($errBytes, 0, $errBytes.Length)
        }
        $response.Close()
    }
} catch {
    Write-Output "Server exception: $_"
} finally {
    if ($listener) {
        $listener.Stop()
        Write-Output "PowerShell Web Server stopped."
    }
}
