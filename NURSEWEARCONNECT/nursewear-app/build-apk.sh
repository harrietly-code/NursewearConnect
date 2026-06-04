#!/usr/bin/env bash
set -e

echo ""
echo "=========================================="
echo "  NurseWear Connect — APK Build Script"
echo "=========================================="
echo ""

# Check requirements
command -v node >/dev/null 2>&1 || { echo "❌ Node.js not found. Install from https://nodejs.org"; exit 1; }
command -v npx  >/dev/null 2>&1 || { echo "❌ npx not found. Run: npm install -g npx"; exit 1; }

if [ -z "$ANDROID_HOME" ]; then
  echo "❌ ANDROID_HOME is not set."
  echo "   Install Android Studio and set ANDROID_HOME to your SDK path."
  echo "   Example: export ANDROID_HOME=\$HOME/Android/Sdk"
  exit 1
fi

echo "✅ Node: $(node -v)"
echo "✅ ANDROID_HOME: $ANDROID_HOME"
echo ""

# Install mobile dependencies
echo "📦 Installing mobile dependencies..."
cd mobile
npm install

# Set API URL if provided
if [ -n "$API_URL" ]; then
  echo "🔗 Setting API URL to: $API_URL"
  sed -i "s|export const BASE_URL = .*|export const BASE_URL = '$API_URL';|" src/services/api.js
fi

# Build APK
echo ""
echo "🔨 Building release APK..."
cd android
./gradlew assembleRelease --no-daemon

APK_PATH="app/build/outputs/apk/release/app-release.apk"
if [ -f "$APK_PATH" ]; then
  echo ""
  echo "✅ APK built successfully!"
  echo "📍 Location: mobile/android/$APK_PATH"
  echo ""
  echo "Install on connected device:"
  echo "   adb install mobile/android/$APK_PATH"
else
  echo ""
  echo "⚠️  Release APK not found. Trying debug build..."
  ./gradlew assembleDebug --no-daemon
  DEBUG_PATH="app/build/outputs/apk/debug/app-debug.apk"
  if [ -f "$DEBUG_PATH" ]; then
    echo "✅ Debug APK built: mobile/android/$DEBUG_PATH"
  else
    echo "❌ Build failed. Check the Gradle output above for errors."
    exit 1
  fi
fi
