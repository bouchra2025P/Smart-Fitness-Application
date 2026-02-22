Write-Host "Preparing IPFS deploy (frontend)..."

# Ensure script runs from frontend folder
$cwd = Get-Location
Write-Host "Current folder: $cwd"

Write-Host "1) Build Next.js"
npm run build
if ($LASTEXITCODE -ne 0) {
  Write-Error "Build failed. Aborting."
  exit 1
}

Write-Host "2) Export static files (next export)"
# next export may require pages to be exportable; outputs to ./out by default
npx next export -o out
if ($LASTEXITCODE -ne 0) {
  Write-Error "Export failed. Aborting."
  exit 1
}

Write-Host "3) Check for ipfs CLI"
if (-not (Get-Command ipfs -ErrorAction SilentlyContinue)) {
  Write-Warning "ipfs CLI not found. Install https://docs.ipfs.tech/install/ or use web3.storage / nft.storage to upload files."
  Write-Host "Exported site is in: ./out"
  Write-Host "You can add to IPFS with: ipfs add -r out"
  exit 0
}

Write-Host "4) Uploading to local IPFS node... (ipfs add -r out)"
$added = ipfs add -r out
if ($LASTEXITCODE -ne 0) {
  Write-Error "ipfs add failed"
  exit 1
}

# Parse last line that contains the root folder
$lines = $added -split "`n"
$rootLine = $lines | Where-Object { $_ -match "out" } | Select-Object -Last 1
if (-not $rootLine) {
  $rootLine = $lines | Select-Object -Last 1
}

# Expected format: added <cid> out/<file>
$parts = $rootLine -split "\s+"
if ($parts.Length -ge 2) {
  $cid = $parts[1]
  Write-Host "Upload complete. CID: $cid"
  Write-Host "Public gateway URL: https://ipfs.io/ipfs/$cid"
} else {
  Write-Warning "Couldn't parse ipfs output. See raw output below:";
  $added
}
