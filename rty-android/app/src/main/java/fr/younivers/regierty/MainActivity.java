package fr.younivers.regierty;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceError;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.view.View;
import android.view.WindowInsets;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;
import org.json.JSONArray;
import org.json.JSONTokener;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    private static final String HOME = "https://lmaghrebin83.github.io/Film/regie-rty/";
    private static final int EXPORT = 21;
    private WebView web;
    private TextView status;
    private String pendingExport;
    private static boolean https(Uri uri) {
        return "https".equals(uri.getScheme()) && uri.getUserInfo() == null
                && (uri.getPort() == -1 || uri.getPort() == 443);
    }
    static boolean trusted(Uri uri) {
        return https(uri) && "lmaghrebin83.github.io".equals(uri.getHost())
                && ("/Film/regie-rty/".equals(uri.getPath())
                    || "/Film/regie-rty/index.html".equals(uri.getPath()));
    }
    static boolean allowedGitHub(Uri uri) {
        String path = uri.getPath();
        return https(uri) && "github.com".equals(uri.getHost()) &&
                path != null && (path.equals("/lmaghrebin83/Film") || path.startsWith("/lmaghrebin83/Film/"));
    }
    private void external(Uri uri) {
        if (!allowedGitHub(uri)) {
            Toast.makeText(this, "Lien externe bloqué.", Toast.LENGTH_SHORT).show();
            return;
        }
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, uri).addCategory(Intent.CATEGORY_BROWSABLE));
        } catch (Exception e) {
            Toast.makeText(this, "Aucun navigateur disponible pour confirmer sur GitHub.", Toast.LENGTH_LONG).show();
        }
    }
    private boolean route(Uri uri) {
        if (trusted(uri)) return false;
        external(uri);
        return true;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(16,24,39));
        getWindow().setNavigationBarColor(Color.rgb(16,24,39));
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(Color.rgb(16,24,39));
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
            } else {
                v.setPadding(insets.getSystemWindowInsetLeft(),insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(),insets.getSystemWindowInsetBottom());
            }
            return insets;
        });
        LinearLayout toolbar = new LinearLayout(this);
        toolbar.setOrientation(LinearLayout.HORIZONTAL);
        toolbar.setGravity(android.view.Gravity.CENTER_VERTICAL);
        int px=(int)(8*getResources().getDisplayMetrics().density);
        toolbar.setPadding(px,0,px,0);
        TextView title = new TextView(this);
        title.setText("Régie RTY");
        title.setTextColor(Color.WHITE);
        title.setTextSize(20);
        toolbar.addView(title,new LinearLayout.LayoutParams(0,-2,1));
        Button refresh = new Button(this); refresh.setText("Actualiser");
        refresh.setOnClickListener(v -> web.loadUrl(HOME));
        toolbar.addView(refresh,new LinearLayout.LayoutParams(-2,-2));
        Button export = new Button(this); export.setText("Exporter");
        export.setOnClickListener(v -> exportDrafts());
        toolbar.addView(export,new LinearLayout.LayoutParams(-2,-2));
        root.addView(toolbar,new LinearLayout.LayoutParams(-1,-2));
        status = new TextView(this); status.setTextColor(Color.WHITE);
        status.setPadding(px,px,px,px); status.setText("Connexion à la régie…");
        root.addView(status,new LinearLayout.LayoutParams(-1,-2));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16,24,39));
        root.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        setContentView(root);
        root.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,false);
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest req) {
                if (!req.isForMainFrame()) return true;
                return route(req.getUrl());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w, String url) {
                return route(Uri.parse(url));
            }
            @Override public void onPageStarted(WebView w, String url, Bitmap icon) {
                if (!trusted(Uri.parse(url))) {
                    w.stopLoading();
                    return;
                }
                status.setVisibility(View.VISIBLE);
                status.setText("Connexion à la régie…");
            }
            @Override public void onPageFinished(WebView w, String url) {
                if(trusted(Uri.parse(url)) && "Connexion à la régie…".contentEquals(status.getText())) {
                    status.setVisibility(View.GONE);
                }
            }
            @Override public void onReceivedError(WebView w, WebResourceRequest req, WebResourceError error) {
                if(req.isForMainFrame()) {
                    status.setVisibility(View.VISIBLE);
                    status.setText("Régie inaccessible. Vérifie Internet puis appuie sur Actualiser.");
                }
            }
        });
        web.setDownloadListener((url,ua,content,mime,len) -> {
            if(url != null && url.startsWith("blob:https://lmaghrebin83.github.io/")) exportDrafts();
        });
        if (state != null) {
            pendingExport=state.getString("export");
            web.restoreState(state);
        }
        if (web.getUrl()==null || !trusted(Uri.parse(web.getUrl()))) web.loadUrl(HOME);
    }
    private void exportDrafts() {
        if(web.getUrl()==null || !trusted(Uri.parse(web.getUrl()))) return;
        web.evaluateJavascript("localStorage.getItem('rty-drafts') || '[]'", result -> {
            try {
                Object decoded=new JSONTokener(result).nextValue();
                if(!(decoded instanceof String)) throw new IllegalArgumentException();
                String data=(String)decoded;
                if(data.length()>500000) throw new IllegalArgumentException();
                pendingExport=new JSONArray(data).toString(2);
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"rty-brouillons.json");
                startActivityForResult(intent, EXPORT);
            } catch(Exception e) {
                Toast.makeText(this,"Export impossible. Réessaie depuis la régie.",Toast.LENGTH_LONG).show();
            }
        });
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request,result,data);
        if(request!=EXPORT) return;
        try {
            if(result==RESULT_OK && data!=null && data.getData()!=null && pendingExport!=null) {
                try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")) {
                    if(out==null) throw new IllegalStateException();
                    out.write(pendingExport.getBytes(StandardCharsets.UTF_8));
                }
                Toast.makeText(this,"Brouillons exportés.",Toast.LENGTH_SHORT).show();
            }
        } catch(Exception e) { Toast.makeText(this,"Export non enregistré.",Toast.LENGTH_LONG).show(); }
        finally { pendingExport=null; }
    }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if(web!=null) web.saveState(out);
        if(pendingExport!=null && pendingExport.length()<100000) out.putString("export",pendingExport);
    }
    @Override public void onBackPressed() {
        if(web.canGoBack()) web.goBack(); else super.onBackPressed();
    }
    @Override protected void onDestroy() {
        if(web!=null){web.stopLoading();web.destroy();web=null;}
        super.onDestroy();
    }
}
