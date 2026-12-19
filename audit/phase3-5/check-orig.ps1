$urls = @(
 'http://127.0.0.1:3002/apps/slate-workspace/index.html',
 'http://127.0.0.1:3002/apps/slate-notes/reader.html',
 'http://127.0.0.1:3002/apps/human-core/index.html',
 'http://127.0.0.1:3002/apps/calendar/index.html',
 'http://127.0.0.1:3002/apps/slate-asset-project-library/index.html',
 'http://127.0.0.1:3002/apps/signal/index.html',
 'http://127.0.0.1:3002/apps/habit-tracker/index.html'
)
foreach ($u in $urls) {
  try {
    $r = Invoke-WebRequest -Uri $u -UseBasicParsing -TimeoutSec 6
    Write-Output ($u + ' => ' + $r.StatusCode + ' ' + $r.RawContentLength)
  } catch {
    Write-Output ($u + ' => ERR ' + $_.Exception.Message)
  }
}
