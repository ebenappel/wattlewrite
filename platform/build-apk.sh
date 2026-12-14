#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PLAT_DIR="$ROOT_DIR/platform"
SDK_DIR="${ANDROID_HOME:-/opt/android-sdk}"
BT="$SDK_DIR/build-tools/35.0.0"
PLATFORM_JAR="$SDK_DIR/platforms/android-35/android.jar"
WORK_DIR="${1:-/tmp/wattlewrite-apk-build}"
OUT_APK="${2:-$WORK_DIR/WattleWrite-2.0.0.apk}"

rm -rf "$WORK_DIR"
mkdir -p "$WORK_DIR"/{compiled_res,gen,classes,dex,assets,stage}

# 1. Inject device.js bridge into index.html for Android WebView assets
node -e "
const fs = require('fs');
const html = fs.readFileSync('$ROOT_DIR/index.html', 'utf8');
const dev = fs.readFileSync('$PLAT_DIR/device.js', 'utf8').replace('__APP__', 'WattleWrite');
const injected = html.replace('<script>', '<script>' + dev + '</script><script>');
fs.writeFileSync('$WORK_DIR/assets/index.html', injected, 'utf8');
"
cp "$ROOT_DIR/icon.png" "$ROOT_DIR/manifest.json" "$WORK_DIR/assets/"

# 2. Compile Android resources with aapt2
"$BT/aapt2" compile --dir "$PLAT_DIR/res" -o "$WORK_DIR/compiled_res/res.zip"
"$BT/aapt2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$PLAT_DIR/AndroidManifest.xml" \
  --java "$WORK_DIR/gen" \
  -A "$WORK_DIR/assets" \
  -o "$WORK_DIR/stage/unaligned.apk" \
  "$WORK_DIR/compiled_res/res.zip"

# Keep checked-in R.java in sync with compiled resources
cp "$WORK_DIR/gen/au/iris/wattlewrite/R.java" "$PLAT_DIR/src/au/iris/wattlewrite/R.java"

# 3. Compile Java sources
javac -source 11 -target 11 -classpath "$PLATFORM_JAR" \
  -d "$WORK_DIR/classes" \
  "$WORK_DIR/gen/au/iris/wattlewrite/R.java" \
  "$PLAT_DIR"/src/*.java

# 4. Dex classes with d8
find "$WORK_DIR/classes" -name '*.class' > "$WORK_DIR/classes.list"
"$BT/d8" --lib "$PLATFORM_JAR" --min-api 26 --output "$WORK_DIR/dex" @"$WORK_DIR/classes.list"

# 5. Add classes.dex to APK, zipalign, and sign
(cd "$WORK_DIR/dex" && zip -q "$WORK_DIR/stage/unaligned.apk" classes.dex)
"$BT/zipalign" -f 4 "$WORK_DIR/stage/unaligned.apk" "$WORK_DIR/stage/aligned.apk"

KEYSTORE="${WATTLE_KEYSTORE:-$WORK_DIR/debug.keystore}"
KS_PASS="${WATTLE_KS_PASS:-android}"
KS_ALIAS="${WATTLE_KS_ALIAS:-androiddebugkey}"
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v -keystore "$KEYSTORE" -storepass "$KS_PASS" \
    -alias "$KS_ALIAS" -keypass "$KS_PASS" -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=WattleWrite Debug,O=Wattle Suite,C=AU" >/dev/null 2>&1
fi

"$BT/apksigner" sign --ks "$KEYSTORE" --ks-pass "pass:$KS_PASS" \
  --ks-key-alias "$KS_ALIAS" --key-pass "pass:$KS_PASS" \
  --out "$OUT_APK" "$WORK_DIR/stage/aligned.apk"
"$BT/apksigner" verify --verbose "$OUT_APK" | head -n 12
ls -lh "$OUT_APK"
