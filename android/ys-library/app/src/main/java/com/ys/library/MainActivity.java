package com.ys.library;
import android.app.Activity; import android.os.Bundle; import android.webkit.WebView; import android.webkit.WebViewClient;
public class MainActivity extends Activity {
private WebView web;
@Override public void onCreate(Bundle b){super.onCreate(b);web=new WebView(this);setContentView(web);web.getSettings().setJavaScriptEnabled(true);web.getSettings().setDomStorageEnabled(true);web.getSettings().setAllowFileAccess(false);web.getSettings().setAllowContentAccess(false);web.setWebViewClient(new WebViewClient());web.loadUrl("https://lmaghrebin83.github.io/Film/ys-library/?app=ysl_android");}
@Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
}