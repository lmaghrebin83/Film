package fr.younivers.update;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.security.MessageDigest;
import java.util.WeakHashMap;
import java.util.Locale;

/** Checks only the official signed release catalog. Never silently installs or
 * offers a different package/signature, and never modifies media or app data. */
public final class NativeUpdate {
    private static final String ROOT="https://github.com/lmaghrebin83/Film/releases/download/";
    private static final String CATALOG=ROOT+"android-stable/updates.json";
    private static final long LIMIT=100L*1024*1024;
    private static final WeakHashMap<Activity,State> STATES=new WeakHashMap<>();
    private static class State { long checked; boolean busy, dialog; }
    private static class Offer {
        String packageId, label, url, hash, cert; long version, size;
    }
    private static State state(Activity a){State s=STATES.get(a);if(s==null){s=new State();STATES.put(a,s);}return s;}
    private static boolean alive(Activity a){return !a.isFinishing()&&!a.isDestroyed();}
    private static long version(PackageInfo p){return Build.VERSION.SDK_INT>=28?p.getLongVersionCode():p.versionCode;}
    private static String hex(byte[] b){StringBuilder s=new StringBuilder();for(byte v:b)s.append(String.format(Locale.ROOT,"%02x",v&255));return s.toString();}
    private static String cert(PackageInfo p)throws Exception{
        Signature[] sig=p.signatures;
        if(sig==null||sig.length!=1)throw new IOException("Unexpected signer");
        return hex(MessageDigest.getInstance("SHA-256").digest(sig[0].toByteArray()));
    }
    private static boolean allowed(URL u){
        String h=u.getHost();
        return "https".equals(u.getProtocol())&&(u.getPort()==-1||u.getPort()==443)
            && ("github.com".equals(h)||"release-assets.githubusercontent.com".equals(h)||"objects.githubusercontent.com".equals(h));
    }
    private static HttpsURLConnection connect(String address)throws Exception{
        URL u=new URL(address);
        for(int n=0;n<6;n++){
            if(!allowed(u)||u.getUserInfo()!=null)throw new IOException("Invalid download host");
            HttpsURLConnection c=(HttpsURLConnection)u.openConnection();
            c.setInstanceFollowRedirects(false);c.setConnectTimeout(10000);c.setReadTimeout(18000);
            c.setUseCaches(false);int status=c.getResponseCode();
            if(status>=300&&status<400){String next=c.getHeaderField("Location");c.disconnect();if(next==null)throw new IOException("Invalid redirect");u=new URL(u,next);continue;}
            if(status!=200){c.disconnect();throw new IOException("HTTP "+status);}return c;
        }
        throw new IOException("Too many redirects");
    }
    private static JSONObject catalog()throws Exception{
        HttpsURLConnection c=connect(CATALOG);
        try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[4096];int r;while((r=in.read(buf))!=-1){if(out.size()+r>262144)throw new IOException("Catalog too large");out.write(buf,0,r);}
            return new JSONObject(out.toString("UTF-8"));
        }finally{c.disconnect();}
    }
    public static void check(Activity a){
        State s=state(a);long now=SystemClock.elapsedRealtime();
        if(s.busy||s.dialog||(s.checked!=0&&now-s.checked<15*60*1000))return;
        s.checked=now;s.busy=true;
        new Thread(()->{
            Offer offer=null;
            try{
                PackageInfo installed=a.getPackageManager().getPackageInfo(a.getPackageName(),PackageManager.GET_SIGNATURES);
                JSONObject data=catalog();if(data.getInt("schema")!=1)throw new IOException("Unknown schema");
                JSONObject item=data.getJSONObject("apps").optJSONObject(a.getPackageName());
                if(item!=null){
                    Offer o=new Offer();o.packageId=a.getPackageName();o.label=item.getString("label");o.url=item.getString("url");o.hash=item.getString("sha256").toLowerCase(Locale.ROOT);o.cert=item.getString("certSha256").toLowerCase(Locale.ROOT);o.version=item.getLong("versionCode");o.size=item.getLong("size");
                    if(o.version>version(installed)&&o.cert.equals(cert(installed))&&o.hash.matches("[a-f0-9]{64}")&&o.url.startsWith(ROOT)&&o.url.endsWith(".apk")&&o.size>0&&o.size<=LIMIT&&o.label.length()<=100)offer=o;
                }
            }catch(Exception ignored){}
            Offer found=offer;a.runOnUiThread(()->{s.busy=false;if(alive(a)&&a.hasWindowFocus()&&found!=null)prompt(a,s,found);else if(found!=null)s.checked=0;});
        },"signed-update-check").start();
    }
    private static void prompt(Activity a,State s,Offer o){
        s.dialog=true;
        AlertDialog d=new AlertDialog.Builder(a).setTitle("Mise à jour disponible")
            .setMessage(o.label+" — installez la nouvelle version sans supprimer l’application ni ses données. Android peut demander votre confirmation.")
            .setNegativeButton("Plus tard",(x,y)->{})
            .setPositiveButton("Mettre à jour",(x,y)->{
                if(Build.VERSION.SDK_INT>=26&&!a.getPackageManager().canRequestPackageInstalls()){
                    s.checked=0;
                    new AlertDialog.Builder(a).setTitle("Autorisation Android")
                        .setMessage("Android doit autoriser cette application à proposer ses propres mises à jour. Vous pourrez ensuite confirmer l’installation. Rien ne sera installé à votre insu.")
                        .setNegativeButton("Annuler",null).setPositiveButton("Ouvrir les paramètres",(p,q)->{try{a.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+a.getPackageName())));}catch(Exception e){toast(a,"Autorisation indisponible sur cet appareil.");}}).show();
                    return;
                }
                download(a,s,o);
            }).create();
        d.setOnDismissListener(x->s.dialog=false);d.show();
        d.getButton(AlertDialog.BUTTON_POSITIVE).requestFocus();
    }
    private static void toast(Activity a,String msg){Toast.makeText(a,msg,Toast.LENGTH_LONG).show();}
    private static void download(Activity a,State s,Offer o){
        s.busy=true;toast(a,"Téléchargement de la mise à jour…");
        new Thread(()->{
            File partial=new File(a.getCacheDir(),"native-update.part");
            File dest=new File(a.getCacheDir(),UpdateFileProvider.APK);
            boolean valid=false;
            try{
                HttpsURLConnection c=connect(o.url);
                MessageDigest digest=MessageDigest.getInstance("SHA-256");long size=0;
                try(InputStream in=c.getInputStream();FileOutputStream out=new FileOutputStream(partial)){
                    byte[] buf=new byte[32768];int n;while((n=in.read(buf))!=-1){size+=n;if(size>o.size||size>LIMIT)throw new IOException("Size mismatch");digest.update(buf,0,n);out.write(buf,0,n);}
                }finally{c.disconnect();}
                if(size!=o.size||!hex(digest.digest()).equals(o.hash))throw new IOException("Hash mismatch");
                PackageManager pm=a.getPackageManager();PackageInfo installed=pm.getPackageInfo(o.packageId,PackageManager.GET_SIGNATURES);
                // Android's archive parser expects an APK filename.
                if(dest.exists()&&!dest.delete())throw new IOException("Previous file unavailable");
                if(!partial.renameTo(dest))throw new IOException("Rename failed");
                PackageInfo next=pm.getPackageArchiveInfo(dest.getAbsolutePath(),PackageManager.GET_SIGNATURES);
                if(next==null||!o.packageId.equals(next.packageName)||version(next)!=o.version||version(next)<=version(installed)||!o.cert.equals(cert(next))||!o.cert.equals(cert(installed)))throw new IOException("APK incompatible");
                valid=true;
            }catch(Exception ignored){partial.delete();dest.delete();}
            final boolean ready=valid;a.runOnUiThread(()->{
                s.busy=false;
                if(!alive(a))return;
                if(!ready){s.checked=0;toast(a,"Mise à jour refusée ou indisponible. Application actuelle conservée.");return;}
                try{
                    Uri uri=Uri.parse("content://"+a.getPackageName()+".updatefiles/"+UpdateFileProvider.APK);
                    Intent install=new Intent(Intent.ACTION_VIEW).setDataAndType(uri,"application/vnd.android.package-archive");
                    install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    a.startActivity(install);
                }catch(Exception e){s.checked=0;toast(a,"Le programme d’installation Android n’est pas disponible.");}
            });
        },"signed-update-download").start();
    }
}
