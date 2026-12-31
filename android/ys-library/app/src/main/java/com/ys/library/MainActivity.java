package com.ys.library;

import android.app.Activity;
import android.os.Bundle;
import android.net.Uri;
import android.graphics.Bitmap;
import android.media.AudioAttributes;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebMessage;
import android.webkit.WebMessagePort;
import org.json.JSONObject;
import java.util.Locale;

public class MainActivity extends Activity {
    private static final String HOME = "https://lmaghrebin83.github.io/Film/ys-library/?app=ysl_android";
    private static final Uri ORIGIN = Uri.parse("https://lmaghrebin83.github.io");
    private WebView web;
    private TextToSpeech tts;
    private boolean voiceReady = false;
    private WebMessagePort port;
    private String active = null;
    private long generation = 0;

    private boolean trusted(String url) {
        try {
            Uri u = Uri.parse(url);
            String path = u.getPath();
            return "https".equals(u.getScheme()) && "lmaghrebin83.github.io".equals(u.getHost())
                && (u.getPort() == -1 || u.getPort() == 443) && path != null
                && path.startsWith("/Film/ys-library/");
        } catch (Exception e) { return false; }
    }

    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        setContentView(web);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view, String url, Bitmap icon) {
                closeVoicePort();
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (trusted(url) && url.equals(view.getUrl())) connectVoicePort();
            }
        });
        tts = new TextToSpeech(this, status -> runOnUiThread(() -> {
            if (tts == null || status != TextToSpeech.SUCCESS) { sendReady(); return; }
            voiceReady = tts.setLanguage(Locale.FRANCE) >= TextToSpeech.LANG_AVAILABLE;
            tts.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) {}
                @Override public void onDone(String id) { finished(id, true); }
                @Override public void onError(String id) { finished(id, false); }
                @Override public void onError(String id, int errorCode) { finished(id, false); }
            });
            sendReady();
        }));
        web.loadUrl(HOME);
    }

    private void connectVoicePort() {
        closeVoicePort();
        try {
            WebMessagePort[] channels = web.createWebMessageChannel();
            port = channels[0];
            port.setWebMessageCallback(new WebMessagePort.WebMessageCallback() {
                @Override public void onMessage(WebMessagePort from, WebMessage message) {
                    if (from != port || web == null || !trusted(web.getUrl())) return;
                    handleVoice(message.getData());
                }
            });
            web.postWebMessage(new WebMessage("ysl-voice-port-v1", new WebMessagePort[]{channels[1]}), ORIGIN);
            sendReady();
        } catch (Exception e) { closeVoicePort(); }
    }

    private void handleVoice(String data) {
        try {
            if (data == null || data.length() > 8000) return;
            JSONObject m = new JSONObject(data);
            String type = m.optString("type");
            if ("status".equals(type)) { sendReady(); return; }
            if ("stop".equals(type)) { stopVoice(); return; }
            if (!"speak".equals(type)) return;
            String id = m.optString("id"), text = m.optString("text");
            if (!id.matches("[0-9]{1,14}") || text.isEmpty() || text.length() > TextToSpeech.getMaxSpeechInputLength()) return;
            stopVoice();
            if (!voiceReady || tts == null) { send("error", id); return; }
            float rate = (float) Math.max(0.6, Math.min(1.5, m.optDouble("rate", 0.95)));
            tts.setSpeechRate(rate);
            active = (++generation) + ":" + id;
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, active) != TextToSpeech.SUCCESS) {
                active = null; send("error", id);
            }
        } catch (Exception ignored) {}
    }

    private void finished(String id, boolean ok) {
        runOnUiThread(() -> {
            if (id == null || !id.equals(active)) return;
            active = null;
            send(ok ? "done" : "error", id.substring(id.indexOf(':') + 1));
        });
    }

    private void sendReady() {
        try { JSONObject o = new JSONObject(); o.put("type","ready"); o.put("ok",voiceReady); post(o); } catch (Exception ignored) {}
    }

    private void send(String type, String id) {
        try { JSONObject o = new JSONObject(); o.put("type",type); o.put("id",id); post(o); } catch (Exception ignored) {}
    }

    private void post(JSONObject o) {
        if (port != null && web != null && trusted(web.getUrl()))
            try { port.postMessage(new WebMessage(o.toString())); } catch (Exception ignored) {}
    }

    private void stopVoice() {
        active = null;
        if (tts != null) tts.stop();
    }

    private void closeVoicePort() {
        stopVoice();
        if (port != null) { try { port.close(); } catch (Exception ignored) {} port = null; }
    }

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else super.onBackPressed();
    }

    @Override protected void onDestroy() {
        closeVoicePort();
        if (tts != null) { tts.shutdown(); tts = null; }
        super.onDestroy();
    }
    @Override protected void onResume(){super.onResume();fr.younivers.update.NativeUpdate.check(this);}
}
