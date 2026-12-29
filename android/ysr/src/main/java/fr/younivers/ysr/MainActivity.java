package fr.younivers.ysr;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final int BG=0xff071426,CARD=0xff12283b,ACTIVE=0xff1d574a,TEXT=0xfff0f7ff,SECONDARY=0xff9cb7ca,ACCENT=0xff65f0b3;
    private final Map<String,Button> buttons=new LinkedHashMap<>();
    private TextView stationName,track,status;private Button play;
    private String selected="general";private boolean listening=false;
    private final BroadcastReceiver receiver=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){
        selected=i.getStringExtra("station");if(selected==null)selected="general";listening=i.getBooleanExtra("listening",false);
        String t=i.getStringExtra("title"),s=i.getStringExtra("status");stationName.setText("YSR · "+RadioCatalog.STATIONS.get(selected));track.setText(t==null||t.isEmpty()?"Radio en direct":t);status.setText(s==null?"":s);play.setText(listening?"Pause":"Écouter");
        String[] keys=i.getStringArrayExtra("keys");int[] count=i.getIntArrayExtra("counts");if(keys!=null&&count!=null)for(int k=0;k<Math.min(keys.length,count.length);k++){Button b=buttons.get(keys[k]);if(b!=null)b.setText(RadioCatalog.STATIONS.get(keys[k])+"\n"+(count[k]>0?count[k]+" titres":"À venir"));}
        recolor();
    }};
    @Override public void onCreate(Bundle state){
        super.onCreate(state);selected=getSharedPreferences("radio",MODE_PRIVATE).getString("station","general");
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(BG);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setPadding(dp(18),dp(20),dp(18),dp(24));scroll.addView(root);setContentView(scroll);
        TextView logo=label("YSR",32,ACCENT,true);root.addView(logo);root.addView(label("La radio de Younivers",15,SECONDARY,false));
        LinearLayout card=new LinearLayout(this);card.setOrientation(LinearLayout.VERTICAL);card.setPadding(dp(18),dp(18),dp(18),dp(18));card.setBackground(shape(CARD,16));
        LinearLayout.LayoutParams cp=new LinearLayout.LayoutParams(-1,-2);cp.setMargins(0,dp(22),0,dp(20));root.addView(card,cp);
        stationName=label("YSR · "+RadioCatalog.STATIONS.get(selected),17,ACCENT,true);card.addView(stationName);
        track=label("Radio en direct",24,TEXT,true);track.setPadding(0,dp(12),0,dp(8));card.addView(track);
        status=label("Choisissez une station",14,SECONDARY,false);card.addView(status);
        play=new Button(this);play.setAllCaps(false);play.setTextColor(TEXT);play.setText("Écouter");play.setTextSize(17);play.setBackground(shape(ACTIVE,12));LinearLayout.LayoutParams bp=new LinearLayout.LayoutParams(-1,dp(56));bp.setMargins(0,dp(18),0,0);card.addView(play,bp);play.setOnClickListener(v->send(listening?RadioService.PAUSE:RadioService.PLAY,selected));
        root.addView(label("Stations",19,TEXT,true));
        int columns=getResources().getConfiguration().screenWidthDp>=600?3:2;
        LinearLayout row=null;int n=0;
        for(Map.Entry<String,String> entry:RadioCatalog.STATIONS.entrySet()){
            if(n%columns==0){row=new LinearLayout(this);row.setOrientation(LinearLayout.HORIZONTAL);root.addView(row,new LinearLayout.LayoutParams(-1,-2));}
            Button b=new Button(this);b.setAllCaps(false);b.setTextSize(14);b.setTextColor(TEXT);b.setText(entry.getValue());b.setPadding(dp(8),dp(5),dp(8),dp(5));
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,dp(68),1);lp.setMargins(dp(4),dp(6),dp(4),dp(4));row.addView(b,lp);
            String key=entry.getKey();buttons.put(key,b);b.setOnClickListener(v->{selected=key;recolor();send(RadioService.PLAY,key);});n++;
        }
        recolor();
        TextView tip=label("La lecture continue dans Android, écran verrouillé. Utilisez les commandes de notification pour mettre en pause ou reprendre.",13,SECONDARY,false);tip.setPadding(0,dp(18),0,0);root.addView(tip);
        if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},42);
    }
    private void recolor(){for(Map.Entry<String,Button> e:buttons.entrySet())e.getValue().setBackground(shape(e.getKey().equals(selected)?ACTIVE:CARD,10));}
    private void send(String action,String station){
        Intent i=new Intent(this,RadioService.class).setAction(action);i.putExtra("station",station);
        if(RadioService.PLAY.equals(action))startForegroundService(i);else startService(i);
    }
    @Override protected void onStart(){super.onStart();IntentFilter f=new IntentFilter(RadioService.UPDATE);if(Build.VERSION.SDK_INT>=33)registerReceiver(receiver,f,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(receiver,f);send(RadioService.STATE,selected);}
    @Override protected void onStop(){unregisterReceiver(receiver);super.onStop();}
    private int dp(int value){return Math.round(value*getResources().getDisplayMetrics().density);}
    private TextView label(String words,int size,int color,boolean bold){TextView v=new TextView(this);v.setText(words);v.setTextSize(size);v.setTextColor(color);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;}
    private GradientDrawable shape(int color,int radius){GradientDrawable b=new GradientDrawable();b.setColor(color);b.setCornerRadius(dp(radius));return b;}
}
