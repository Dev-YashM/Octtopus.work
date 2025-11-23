# PowerShell script to download and extract Vosk model for Windows
# Run: .\install-vosk-model.ps1

Write-Host "Downloading Vosk Small English Model (39MB)..." -ForegroundColor Green

$modelUrl = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"
$zipFile = "vosk-model.zip"
$modelDir = "vosk-model-small-en-us-0.15"

# Download the model
try {
    Invoke-WebRequest -Uri $modelUrl -OutFile $zipFile -UseBasicParsing
    Write-Host "Download complete!" -ForegroundColor Green
} catch {
    Write-Host "Error downloading model: $_" -ForegroundColor Red
    exit 1
}

# Extract the model
Write-Host "Extracting model..." -ForegroundColor Green
try {
    if (Test-Path $modelDir) {
        Remove-Item -Recurse -Force $modelDir
    }
    Expand-Archive -Path $zipFile -DestinationPath "." -Force
    Write-Host "Extraction complete!" -ForegroundColor Green
} catch {
    Write-Host "Error extracting model: $_" -ForegroundColor Red
    exit 1
}

# Clean up zip file
Remove-Item $zipFile

Write-Host "`nVosk model installed successfully!" -ForegroundColor Green
Write-Host "Model location: $PWD\$modelDir" -ForegroundColor Cyan
Write-Host "`nYou can now run: npm run transcribe" -ForegroundColor Yellow

