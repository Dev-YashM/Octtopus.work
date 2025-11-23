#!/bin/bash
# Bash script to download and extract Vosk model for Mac/Linux
# Run: chmod +x install-vosk-model.sh && ./install-vosk-model.sh

echo "Downloading Vosk Small English Model (39MB)..."

MODEL_URL="https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"
ZIP_FILE="vosk-model.zip"
MODEL_DIR="vosk-model-small-en-us-0.15"

# Download the model
if command -v wget &> /dev/null; then
    wget -O "$ZIP_FILE" "$MODEL_URL"
elif command -v curl &> /dev/null; then
    curl -L -o "$ZIP_FILE" "$MODEL_URL"
else
    echo "Error: wget or curl is required"
    exit 1
fi

# Extract the model
echo "Extracting model..."
if command -v unzip &> /dev/null; then
    if [ -d "$MODEL_DIR" ]; then
        rm -rf "$MODEL_DIR"
    fi
    unzip -q "$ZIP_FILE"
    echo "Extraction complete!"
else
    echo "Error: unzip is required"
    exit 1
fi

# Clean up zip file
rm "$ZIP_FILE"

echo ""
echo "Vosk model installed successfully!"
echo "Model location: $(pwd)/$MODEL_DIR"
echo ""
echo "You can now run: npm run transcribe"

