package fr.you_space.ystv.tv;
import android.app.Activity;
import android.os.Bundle;
import android.graphics.Color;
import android.net.Uri;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
 private static final String HOME="https://lmaghrebin83.github.io/Film/ys-tv/";
 private WebView web;
 private FrameLayout root;
 private Button retry;
 private String remoteScript="";
 private boolean ready=false;
 private boolean allowed(Uri uri) {
  return "https".equals(uri.getScheme()) && "lmaghrebin83.github.io".equals(uri.getHost()) &&
   ("/Film/ys-tv/".equals(uri.getPath()) || "/Film/ys-tv/index.html".equals(uri.getPath()));
 }
 @Override public void onCreate(Bundle state) {
  super.onCreate(state); immersive();
  getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  try(InputStream in=getAssets().open("remote.js"); ByteArrayOutputStream out=new ByteArrayOutputStream()){
   byte[] buffer=new byte[4096]; int n; while((n=in.read(buffer))!=-1)out.write(buffer,0,n);
   remoteScript = new String(out.toByteArray(),StandardCharsets.UTF_8);
  } catch(IOException e){ throw new IllegalStateException(e); }
  root=new FrameLayout(this); root.setBackgroundColor(Color.BLACK);
  web=new WebView(this); web.setBackgroundColor(Color.BLACK);
  WebSettings s=web.getSettings(); s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setSupportMultipleWindows(false);
  s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportZoom(false);
  web.setFocusable(true);web.setFocusableInTouchMode(true);
  web.setWebChromeClient(new WebChromeClient());
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return r.isForMainFrame()&&!allowed(r.getUrl());}
   @Override public boolean shouldOverrideUrlLoading(WebView w,String url){return !allowed(Uri.parse(url));}
   @Override public void onPageStarted(WebView w,String u,android.graphics.Bitmap f){ready=false;}
   @Override public void onPageFinished(WebView w,String u){if(allowed(Uri.parse(u)) && retry.getVisibility()!=View.VISIBLE){ready=true; web.evaluateJavascript(remoteScript,null);}}
   @Override public void onReceivedError(WebView w,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())showRetry();}
   @Override public void onReceivedHttpError(WebView w,WebResourceRequest r,WebResourceResponse e){if(r.isForMainFrame())showRetry();}
  });
  root.addView(web,new FrameLayout.LayoutParams(-1,-1));
  retry=new Button(this);retry.setText("YS.TV — Connexion indisponible. Réessayer");retry.setVisibility(View.GONE);
  FrameLayout.LayoutParams p=new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER);root.addView(retry,p);
  retry.setOnClickListener(new View.OnClickListener(){@Override public void onClick(View v){retry.setVisibility(View.GONE);web.requestFocus();web.loadUrl(HOME);}});
  setContentView(root);web.requestFocus();web.loadUrl(HOME);
 }
 private void showRetry(){ready=false;retry.setVisibility(View.VISIBLE);retry.requestFocus();}
 private void immersive(){getWindow().getDecorView().setSystemUiVisibility(5894);}
 @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus);if(focus)immersive();}
 private void command(String cmd){if(ready)web.evaluateJavascript("window.YSTVRemote&&window.YSTVRemote("+org.json.JSONObject.quote(cmd)+")",null);}
 @Override public boolean dispatchKeyEvent(KeyEvent e){
  if(!ready||retry.getVisibility()==View.VISIBLE)return super.dispatchKeyEvent(e);
  String c=null;
  switch(e.getKeyCode()){
   case KeyEvent.KEYCODE_DPAD_UP:c="up";break;case KeyEvent.KEYCODE_DPAD_DOWN:c="down";break;
   case KeyEvent.KEYCODE_DPAD_LEFT:c="left";break;case KeyEvent.KEYCODE_DPAD_RIGHT:c="right";break;
   case KeyEvent.KEYCODE_DPAD_CENTER:case KeyEvent.KEYCODE_ENTER:case KeyEvent.KEYCODE_NUMPAD_ENTER:c="ok";break;
   case KeyEvent.KEYCODE_CHANNEL_UP:case KeyEvent.KEYCODE_PAGE_UP:c="plus";break;
   case KeyEvent.KEYCODE_CHANNEL_DOWN:case KeyEvent.KEYCODE_PAGE_DOWN:c="minus";break;
   case KeyEvent.KEYCODE_MENU:c="menu";break;
   case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE:case KeyEvent.KEYCODE_MEDIA_PLAY:c="play";break;
  }
  if(c==null)return super.dispatchKeyEvent(e);
  if(e.getAction()==KeyEvent.ACTION_DOWN && (e.getRepeatCount()==0||c.equals("up")||c.equals("down")||c.equals("left")||c.equals("right")))command(c);
  return true;
 }
 @Override public void onBackPressed(){
  if(!ready){super.onBackPressed();return;}
  web.evaluateJavascript("window.YSTVRemote ? window.YSTVRemote('back') : false",new ValueCallback<String>(){@Override public void onReceiveValue(String r){if(!"true".equals(r))finish();}});
 }
 @Override protected void onPause(){super.onPause();if(web!=null){web.onPause();web.pauseTimers();}}
 @Override protected void onResume(){super.onResume();if(web!=null){web.resumeTimers();web.onResume(); if(ready)web.evaluateJavascript("try{document.getElementById('live-iframe').contentWindow.document.dispatchEvent(new Event('visibilitychange'));}catch(e){}",null);}}
 @Override protected void onDestroy(){if(web!=null){web.stopLoading();web.loadUrl("about:blank");root.removeView(web);web.destroy();}super.onDestroy();}
}