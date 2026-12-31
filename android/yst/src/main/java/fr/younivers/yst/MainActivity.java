package fr.younivers.yst;
import android.app.Activity;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Button;
import android.view.Gravity;
import android.net.Uri;
import android.content.Intent;
import android.graphics.Color;

public class MainActivity extends Activity {
    private static final String HOME="https://lmaghrebin83.github.io/Film/ys-tv/?app=yst_android";
    private WebView web;
    private Button regie;
    private FrameLayout root;
    private View fullscreen;
    private WebChromeClient.CustomViewCallback fullscreenCallback;
    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        root=new FrameLayout(this); root.setBackgroundColor(Color.rgb(7,20,38));
        web=new WebView(this); root.addView(web,new FrameLayout.LayoutParams(-1,-1));setContentView(root);
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web,true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){
                if(!req.isForMainFrame())return false;
                Uri u=req.getUrl();
                if("https".equals(u.getScheme())&&"lmaghrebin83.github.io".equals(u.getHost())&&u.getPath()!=null&&u.getPath().startsWith("/Film/"))return false;
                if("https".equals(u.getScheme())||"mailto".equals(u.getScheme()))try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception ignored){}
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public void onShowCustomView(View view,CustomViewCallback cb){
                if(fullscreen!=null){cb.onCustomViewHidden();return;}
                fullscreen=view;fullscreenCallback=cb;refreshRegie();
                root.addView(view,new FrameLayout.LayoutParams(-1,-1));web.setVisibility(View.GONE);
                getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
                getWindow().getDecorView().setSystemUiVisibility(5894);
            }
            @Override public void onHideCustomView(){exitFullscreen();}
        });
        boolean tv=(getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_TYPE_MASK)==android.content.res.Configuration.UI_MODE_TYPE_TELEVISION;
        if(saved==null)web.loadUrl(HOME+(tv?"&tv=1":""));else web.restoreState(saved);
        regie=new Button(this);regie.setText("Régie");regie.setAllCaps(false);regie.setTextSize(12);regie.setAlpha(.84f);regie.setVisibility(View.GONE);FrameLayout.LayoutParams rp=new FrameLayout.LayoutParams(-2,-2,Gravity.BOTTOM|Gravity.END);rp.setMargins(0,0,12,12);root.addView(regie,rp);regie.setOnClickListener(v->{Intent launch=getPackageManager().getLaunchIntentForPackage("fr.younivers.ysg");if(launch!=null)startActivity(launch);});refreshRegie();
    }
    private void refreshRegie(){if(regie!=null)regie.setVisibility(fullscreen==null&&getPackageManager().getLaunchIntentForPackage("fr.younivers.ysg")!=null?View.VISIBLE:View.GONE);}
    private void exitFullscreen(){
        if(fullscreen==null)return;root.removeView(fullscreen);fullscreen=null;web.setVisibility(View.VISIBLE);
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
        getWindow().getDecorView().setSystemUiVisibility(0);
        if(fullscreenCallback!=null)fullscreenCallback.onCustomViewHidden();fullscreenCallback=null;refreshRegie();
    }
    @Override protected void onSaveInstanceState(Bundle out){web.saveState(out);super.onSaveInstanceState(out);}
    @Override protected void onPause(){super.onPause();web.onPause();}
    @Override protected void onResume(){super.onResume(); fr.younivers.update.NativeUpdate.check(this);web.onResume();refreshRegie();}
    @Override public void onBackPressed(){if(fullscreen!=null)exitFullscreen();else if(web.canGoBack())web.goBack();else super.onBackPressed();}
    @Override protected void onDestroy(){if(web!=null){root.removeView(web);web.destroy();}super.onDestroy();}
}
