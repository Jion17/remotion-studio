#!/bin/bash
# Local render script for Remotion Studio
# Usage: ./render-local.sh [shorts|long] [storyboard.json]

set -e

FORMAT=${1:-shorts}
STORYBOARD=${2:-storyboard.json}
OUTPUT_DIR="out"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

echo "🎬 Remotion Studio - Local Render"
echo "Format: $FORMAT"
echo "Storyboard: $STORYBOARD"
echo "Output: $OUTPUT_DIR"

# Check if storyboard exists
if [ ! -f "$STORYBOARD" ]; then
    echo "❌ Storyboard file not found: $STORYBOARD"
    echo "Usage: ./render-local.sh [shorts|long] [storyboard.json]"
    exit 1
fi

# Check if audio file exists (referenced in storyboard)
AUDIO_FILE=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$STORYBOARD')).metadata.audioFile)")
if [ ! -f "public/audio/$AUDIO_FILE" ]; then
    echo "⚠️  Audio file not found: public/audio/$AUDIO_FILE"
    echo "Please place your voiceover file in public/audio/"
    echo "Or update the storyboard to reference an existing file"
fi

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Determine composition and output file
if [ "$FORMAT" = "shorts" ]; then
    COMPOSITION="ShortsExplainer"
    OUTPUT_FILE="$OUTPUT_DIR/shorts_${TIMESTAMP}.mp4"
    echo "📱 Rendering Shorts (1080x1920)..."
else
    COMPOSITION="LongExplainer"
    OUTPUT_FILE="$OUTPUT_DIR/long_${TIMESTAMP}.mp4"
    echo "🖥️  Rendering Long (1920x1080)..."
fi

# Render with Remotion
echo "🚀 Starting render..."
npx remotion render \
  "src/compositions/${COMPOSITION}.tsx" \
  "$OUTPUT_FILE" \
  --input-props="$STORYBOARD" \
  --concurrency=4 \
  --log-level=info

echo "✅ Render complete: $OUTPUT_FILE"
echo "📁 File size: $(du -h "$OUTPUT_FILE" | cut -f1)"

# Optional: Upload to Supabase
if [ -n "$SUPABASE_URL" ] && [ -n "$SUPABASE_SERVICE_ROLE_KEY" ]; then
    echo "☁️  Uploading to Supabase..."
    npx tsx scripts/upload-to-supabase.ts "$OUTPUT_FILE"
fi