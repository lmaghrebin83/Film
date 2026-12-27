#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
test -n "$sdk" || { echo "Android SDK manquant"; exit 1; }
platform="$(find "$sdk/platforms" -maxdepth 1 -type d -name 'android-*' | grep -E '/android-[0-9]+$' | sort -V | tail -1)"
tools="$(find "$sdk/build-tools" -maxdepth 1 -type d -name '[0-9]*' | grep -E '/[0-9]+\.[0-9]+\.[0-9]+$' | sort -V | tail -1)"
test -f "$platform/android.jar"
test -x "$tools/aapt2"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
mkdir -p "$work/res/drawable-xhdpi" "$work/classes" "$work/dex" dist
cat > "$work/Icons.java" <<'JAVA'
import java.awt.*;
import java.awt.image.BufferedImage;
import java.io.File;
import javax.imageio.ImageIO;
class Icons {
 public static void main(String[] args) throws Exception {
  create(320,180,args[0]+"/banner.png");create(160,160,args[0]+"/icon.png");
 }
 static void create(int w,int h,String path)throws Exception{
  BufferedImage i=new BufferedImage(w,h,BufferedImage.TYPE_INT_ARGB);
  Graphics2D g=i.createGraphics();g.setRenderingHint(RenderingHints.KEY_ANTIALIASING,RenderingHints.VALUE_ANTIALIAS_ON);
  g.setColor(new Color(7,20,38));g.fillRoundRect(0,0,w,h,Math.min(w,h)/6,Math.min(w,h)/6);
  int d=Math.min(w,h)*7/10;g.setColor(new Color(27,82,101));g.setStroke(new BasicStroke(1.5f));g.drawOval((w-d)/2,(h-d)/2,d,d);
  g.setFont(new Font("SansSerif",Font.BOLD,w==h?30:44));
  FontMetrics fm=g.getFontMetrics();int x=(w-fm.stringWidth("YS.TV"))/2,y=h/2+fm.getAscent()/3;
  g.setColor(Color.WHITE);g.drawString("YS.",x,y);g.setColor(new Color(82,217,232));g.drawString("TV",x+fm.stringWidth("YS."),y);
  g.setColor(new Color(239,68,68));g.fillOval(w/2-3,h*67/100,6,6);g.dispose();
  ImageIO.write(i,"PNG",new File(path));
 }
}
JAVA
java -Djava.awt.headless=true "$work/Icons.java" "$work/res/drawable-xhdpi"
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$platform/android.jar" --manifest AndroidManifest.xml -A assets -o "$work/unsigned.apk" "$work/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$platform/android.jar" -d "$work/classes" MainActivity.java
jar cf "$work/classes.jar" -C "$work/classes" .
"$tools/d8" --min-api 23 --lib "$platform/android.jar" --output "$work/dex" "$work/classes.jar"
zip -q -j "$work/unsigned.apk" "$work/dex/classes.dex"
"$tools/zipalign" -f -p 4 "$work/unsigned.apk" "$work/aligned.apk"
keytool -genkeypair -keystore "$work/test.jks" -storepass android -keypass android -alias ystvtest -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=YS.TV Prototype" -noprompt >/dev/null 2>&1
"$tools/apksigner" sign --ks "$work/test.jks" --ks-pass pass:android --key-pass pass:android --out dist/YS.TV-AndroidTV-test.apk "$work/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs dist/YS.TV-AndroidTV-test.apk
"$tools/zipalign" -c -p 4 dist/YS.TV-AndroidTV-test.apk
"$tools/aapt2" dump badging dist/YS.TV-AndroidTV-test.apk | tee "$work/badging.txt"
grep -q 'leanback-launchable-activity' "$work/badging.txt"
unzip -t dist/YS.TV-AndroidTV-test.apk
(cd dist && sha256sum YS.TV-AndroidTV-test.apk > YS.TV-AndroidTV-test.apk.sha256)
