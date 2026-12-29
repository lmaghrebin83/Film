package fr.younivers.ysr;

import android.Manifest;
import android.app.Activity;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import java.io.InputStream;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.*;

public final class MainActivity extends Activity {
    private static final int BG=0xff071426,CARD=0xff12283b,ACTIVE=0xff1d574a,TEXT=0xfff0f7ff,SECONDARY=0xff9cb7ca,ACCENT=0xff65f0b3;
    private final Map<String,LinearLayout> cards=new LinkedHashMap<>();
    private final Map<String,TextView> notes=new LinkedHashMap<>();
    private TextView stationName,track,status;private Button play;
    private String selected="general";private boolean listening=false;
    private final BroadcastReceiver receiver=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){
        selected=i.getStringExtra("station");if(selected==null)selected="general";listening=i.getBooleanExtra("listening",false);
        String t=i.getStringExtra("title"),s=i.getStringExtra("status");stationName.setText("YSR · "+RadioCatalog.STATIONS.get(selected));track.setText(t==null||t.isEmpty()?"Radio en direct":t);status.setText(s==null?"":s);play.setText(listening?"Pause":"Écouter");
        String[] keys=i.getStringArrayExtra("keys");int[] count=i.getIntArrayExtra("counts");if(keys!=null&&count!=null)for(int k=0;k<Math.min(keys.length,count.length);k++){TextView b=notes.get(keys[k]);if(b!=null)b.setText(count[k]>0?count[k]+" titres":"À venir");}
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
        Bitmap standard=asset("music-cartouches.webp"),extra=asset("music-extra-cartouches.webp"),radio=asset("radio-cartouches.webp");
        int columns=getResources().getConfiguration().screenWidthDp>=600?3:2;
        LinearLayout row=null;int n=0;
        for(Map.Entry<String,String> entry:RadioCatalog.STATIONS.entrySet()){
            if(n%columns==0){row=new LinearLayout(this);row.setOrientation(LinearLayout.HORIZONTAL);root.addView(row,new LinearLayout.LayoutParams(-1,-2));}
            String key=entry.getKey();
            LinearLayout tile=new LinearLayout(this);tile.setOrientation(LinearLayout.VERTICAL);tile.setPadding(dp(4),dp(4),dp(4),dp(6));tile.setFocusable(true);tile.setClickable(true);tile.setContentDescription(entry.getValue());
            LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(0,-2,1);lp.setMargins(dp(4),dp(6),dp(4),dp(4));row.addView(tile,lp);
            Bitmap picture=n<10?crop(standard,n,2,5):n<26?crop(extra,n-10,2,8):n<29?crop(radio,n-26,1,3):"instrumental".equals(key)?crop(extra,14,2,8):crop(radio,1,1,3);
            if(picture!=null){ImageView art=new ImageView(this);art.setImageBitmap(picture);art.setScaleType(ImageView.ScaleType.FIT_CENTER);art.setAdjustViewBounds(true);art.setImportantForAccessibility(View.IMPORTANT_FOR_ACCESSIBILITY_NO);tile.addView(art,new LinearLayout.LayoutParams(-1,-2));}
            TextView title=label(entry.getValue(),13,TEXT,true);title.setGravity(Gravity.CENTER);title.setPadding(dp(2),dp(5),dp(2),0);tile.addView(title);
            TextView note=label("Chargement…",11,SECONDARY,false);note.setGravity(Gravity.CENTER);tile.addView(note);notes.put(key,note);
            cards.put(key,tile);tile.setOnClickListener(v->{selected=key;recolor();send(RadioService.PLAY,key);});n++;
        }
        recolor();
        TextView tip=label("La lecture continue dans Android, écran verrouillé. Utilisez les commandes de notification pour mettre en pause ou reprendre.",13,SECONDARY,false);tip.setPadding(0,dp(18),0,0);root.addView(tip);
        if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},42);
    }
    private Bitmap asset(String name){try(InputStream in=getAssets().open(name)){return BitmapFactory.decodeStream(in);}catch(Exception e){return null;}}
    private static Bitmap crop(Bitmap src,int i,int cols,int rows){if(src==null||i<0||i>=cols*rows)return null;int x=src.getWidth()*(i%cols)/cols,y=src.getHeight()*(i/cols)/rows,r=src.getWidth()*(i%cols+1)/cols,b=src.getHeight()*(i/cols+1)/rows;return Bitmap.createBitmap(src,x,y,r-x,b-y);}
    private void recolor(){for(Map.Entry<String,LinearLayout> e:cards.entrySet()){boolean active=e.getKey().equals(selected);GradientDrawable bg=shape(active?ACTIVE:CARD,10);if(active)bg.setStroke(dp(2),ACCENT);e.getValue().setBackground(bg);e.getValue().setSelected(active);}}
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
