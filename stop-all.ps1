# Stops the Java processes that start-all.ps1 started. Stop the frontend with Ctrl+C.
$pids = "$PSScriptRoot\.run\pids.txt"
if (Test-Path $pids) {
    foreach ($id in Get-Content $pids) {
        $p = Get-Process -Id $id -ErrorAction SilentlyContinue
        if ($p -and $p.ProcessName -eq "java") { Stop-Process -Id $id -Confirm:$false }
    }
    Remove-Item $pids
    "Stopped."
} else {
    "Nothing to stop."
}
