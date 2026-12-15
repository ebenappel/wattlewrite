set -eu
cd "$(dirname "$0")"
kit=Windows-Signing-2.0.0
test ! -e "$kit" || { echo "Move the existing signing kit before rebuilding."; exit 1; }
mkdir -p "$kit/build"
cp package.nsi site/platform/windows/* "$kit/"
cp build/wattle.ico "$kit/build/"
while read app ver src path;do
 d="$kit/build/$app"
 mkdir -p "$d"
 cp "$src/index.html" site/*licence.txt "$d/"
 if [ "$app" = WattleWrite ];then
  mcs -target:winexe -win32icon:build/wattle.ico -r:System.Drawing -r:System.Windows.Forms -out:$d/$app.exe Launch.cs
 else
  mcs -target:winexe -win32icon:build/wattle.ico -out:$d/$app.exe Launch.cs
 fi
 opt=""
 if [ "$app" = Iris ];then
 mcs -target:winexe -win32icon:../native/iris.ico -r:System.Drawing -r:System.Windows.Forms -r:/tmp/sdk/System.Speech.dll -out:$d/IrisVoice.exe client/Iris.cs
 opt=-DIRIS
 fi
 printf '%s,%s,%s\n' "$app" "$ver" "$path" >> "$kit/apps.csv"
done <<END
WattleWrite 2.0.0 site wattlewrite
Iris 4.0.0 /tmp/pub iris
FileWorks 4.0.0 /tmp/pub/fileworks iris/fileworks
CineVault v196 /tmp/cv cinevault
END
(cd "$kit" && find build -type f -print0 | sort -z | xargs -0 sha256sum > inputs.sha256)
echo "Prepared $kit. On Windows run Sign-Suite.ps1 to create verified release installers."
