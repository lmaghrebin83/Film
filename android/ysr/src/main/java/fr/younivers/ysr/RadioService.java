package fr.younivers.ysr;

import android.app.*;
import android.content.*;
import android.media.*;
import android.media.session.*;
import android.os.*;
import java.util.concurrent.*;
import java.util.*;

public final class RadioService extends Service {
    static final String PLAY="fr.younivers.ysr.PLAY",PAUSE="fr.younivers.ysr.PAUSE",STATE="fr.younivers.ysr.STATE",UPDATE="fr.younivers.ysr.UPDATE",STOP="fr.younivers.ysr.STOP";
    private static final String CHANNEL="radio_playback";
    private static final int NOTICE=23;
    private static final AudioAttributes ATTRS=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build();
    private final Handler h=new Handler(Looper.getMainLooper());
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private RadioCatalog catalog;
    private RadioCatalog.Slot slot;
    private MediaPlayer player;
    private MediaSession session;
    private AudioManager manager;
    private AudioFocusRequest focus;
    private String station="general",status="Choisissez une radio",title="";
    private boolean listening=false,prepared=false,seeking=false,loading=false,foreground=false,destroyed=false,focusSuspended=false;
    private long refreshed=0,failedStart=Long.MIN_VALUE,lastAudienceMinute=-1;
    private final BroadcastReceiver noisy=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){pause();}};
    @Override public void onCreate(){
        super.onCreate();getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(CHANNEL,"Lecture YSR",NotificationManager.IMPORTANCE_LOW));
        manager=(AudioManager)getSystemService(AUDIO_SERVICE);
        focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(ATTRS).setOnAudioFocusChangeListener(change->{
            if(change==AudioManager.AUDIOFOCUS_GAIN&&listening){focusSuspended=false;slot=null;tick();}
            else if(change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT||change==AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK){focusSuspended=true;if(player!=null&&prepared)try{player.pause();}catch(Exception ignored){}status="Pause audio";publish();}
            else if(change==AudioManager.AUDIOFOCUS_LOSS)pause();
        },h).build();
        session=new MediaSession(this,"YSR Radio");
        session.setCallback(new MediaSession.Callback(){
            @Override public void onPlay(){play(station);}
            @Override public void onPause(){pause();}
            @Override public void onStop(){stopRadio();}
        });session.setActive(true);
        IntentFilter filter=new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY);
        if(Build.VERSION.SDK_INT>=33)registerReceiver(noisy,filter,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(noisy,filter);
        station=getSharedPreferences("radio",MODE_PRIVATE).getString("station","general");
        h.post(ticker);
    }
    private final Runnable ticker=new Runnable(){@Override public void run(){if(destroyed)return;tick();h.postDelayed(this,500);}};
    @Override public int onStartCommand(Intent intent,int flags,int id){
        if(intent==null)return START_NOT_STICKY;
        String action=intent.getAction();
        if(PLAY.equals(action)){play(intent.getStringExtra("station"));}
        else if(PAUSE.equals(action))pause();
        else if(STOP.equals(action))stopRadio();
        else {if(catalog==null)refresh();publish();}
        return START_NOT_STICKY;
    }
    private void play(String requested){
        if(requested!=null&&RadioCatalog.STATIONS.containsKey(requested))station=requested;
        getSharedPreferences("radio",MODE_PRIVATE).edit().putString("station",station).apply();
        listening=true;focusSuspended=false;failedStart=Long.MIN_VALUE;slot=null;releasePlayer();
        status="Connexion à la radio…";title="";
        ensureForeground();publish();
        if(manager.requestAudioFocus(focus)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED){status="Impossible d'obtenir le son. Réessayez.";pause();return;}
        if(catalog==null)refresh();else tick();
    }
    private void refresh(){
        if(loading||destroyed)return;loading=true;
        io.execute(()->{
            RadioCatalog result=null;try{result=RadioCatalog.load();}catch(Exception ignored){}final RadioCatalog value=result;
            h.post(()->{if(destroyed)return;loading=false;refreshed=System.currentTimeMillis();if(value!=null){catalog=value;if(!RadioCatalog.STATIONS.containsKey(station)){station="general";slot=null;releasePlayer();}if(listening)tick();else status="Choisissez une station";}else if(catalog==null){status="Catalogue indisponible · réessayez";if(listening){listening=false;manager.abandonAudioFocusRequest(focus);stopForeground(STOP_FOREGROUND_REMOVE);foreground=false;}}publish();});
        });
    }
    private void tick(){
        if(!listening||focusSuspended)return;
        try{long minute=System.currentTimeMillis()/60000;if(prepared&&player!=null&&player.isPlaying()&&minute!=lastAudienceMinute){lastAudienceMinute=minute;final String currentStation=station;io.execute(()->RadioCatalog.audience("presence",currentStation));}}catch(Exception ignored){}
        if(catalog==null){if(!loading&&System.currentTimeMillis()-refreshed>20000)refresh();return;}
        if(System.currentTimeMillis()-refreshed>30*60*1000&&!loading)refresh();
        long now=catalog.now();RadioCatalog.Slot next=catalog.current(station,now);
        if(next==null){if(slot!=null)releasePlayer();slot=null;title="";if(!"En maintenance · aucun titre disponible".equals(status)){status="En maintenance · aucun titre disponible";publish();}return;}
        if(slot==null||next.start!=slot.start||!next.track.url.equals(slot.track.url)){slot=next;title=slot.track.title;failedStart=Long.MIN_VALUE;openTrack();}
        else if(prepared&&player!=null&&!seeking)try{long target=now-slot.start;int pos=player.getCurrentPosition();if(player.isPlaying()&&Math.abs(pos-target)>3500&&target<player.getDuration()-700){seeking=true;player.seekTo(target,MediaPlayer.SEEK_CLOSEST);}}catch(Exception ignored){}
    }
    private void openTrack(){
        releasePlayer();if(slot==null||!listening)return;
        final RadioCatalog.Slot expected=slot;
        status="Chargement…";publish();
        try{
            final MediaPlayer p=new MediaPlayer();player=p;p.setAudioAttributes(ATTRS);p.setWakeMode(this,PowerManager.PARTIAL_WAKE_LOCK);
            p.setDataSource(expected.track.url);
            p.setOnPreparedListener(mp->{
                if(player!=mp||!listening||slot!=expected)return;prepared=true;
                long target=catalog.now()-expected.start;
                if(target>=expected.track.duration){tick();return;}
                if(target>250){seeking=true;mp.seekTo(Math.min(target,Math.max(0,mp.getDuration()-200)),MediaPlayer.SEEK_CLOSEST);}
                else startPlayer(mp);
            });
            p.setOnSeekCompleteListener(mp->{if(player==mp){seeking=false;if(listening&&!focusSuspended)startPlayer(mp);}});
            p.setOnCompletionListener(mp->{if(player==mp){status="En attente du titre suivant";publish();tick();}});
            p.setOnErrorListener((mp,what,extra)->{if(player==mp){failedStart=expected.start;releasePlayer();status="Programme indisponible · prochain titre à l’heure prévue";publish();}return true;});
            p.prepareAsync();
        }catch(Exception e){failedStart=expected.start;releasePlayer();status="Programme indisponible · prochain titre à l’heure prévue";publish();}
    }
    private void startPlayer(MediaPlayer mp){
        if(player!=mp||!listening||focusSuspended)return;
        try{mp.start();status="En écoute";publish();}catch(Exception ignored){status="Lecture indisponible";publish();}
    }
    private void releasePlayer(){prepared=false;seeking=false;if(player!=null){try{player.release();}catch(Exception ignored){}player=null;}}
    private void pause(){
        listening=false;focusSuspended=false;releasePlayer();slot=null;status="En pause";manager.abandonAudioFocusRequest(focus);
        if(foreground){stopForeground(STOP_FOREGROUND_DETACH);foreground=false;}publish();
    }
    private void stopRadio(){listening=false;releasePlayer();manager.abandonAudioFocusRequest(focus);stopForeground(STOP_FOREGROUND_REMOVE);foreground=false;getSystemService(NotificationManager.class).cancel(NOTICE);stopSelf();}
    private PendingIntent command(String action,int request){return PendingIntent.getService(this,request,new Intent(this,RadioService.class).setAction(action),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);}
    private PendingIntent open(){return PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);}
    private Notification notification(){
        Notification.Builder b=new Notification.Builder(this,CHANNEL).setSmallIcon(android.R.drawable.ic_media_play).setContentTitle("YSR · "+RadioCatalog.STATIONS.get(station)).setContentText(title.isEmpty()?status:title).setContentIntent(open()).setOngoing(listening).setVisibility(Notification.VISIBILITY_PUBLIC).setOnlyAlertOnce(true);
        b.addAction(new Notification.Action.Builder(listening?android.R.drawable.ic_media_pause:android.R.drawable.ic_media_play,listening?"Pause":"Écouter",command(listening?PAUSE:PLAY,1)).build());
        b.addAction(new Notification.Action.Builder(android.R.drawable.ic_menu_close_clear_cancel,"Arrêter",command(STOP,2)).build());
        return b.setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(0,1)).build();
    }
    private void ensureForeground(){if(!foreground){startForeground(NOTICE,notification());foreground=true;}}
    private void publish(){
        if(destroyed)return;
        int state=listening?(prepared&&!seeking&&"En écoute".equals(status)?PlaybackState.STATE_PLAYING:PlaybackState.STATE_BUFFERING):PlaybackState.STATE_PAUSED;
        long pos=slot==null?0:Math.max(0,Math.min(slot.track.duration,(catalog==null?System.currentTimeMillis():catalog.now())-slot.start));
        session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE,title.isEmpty()?status:title).putString(MediaMetadata.METADATA_KEY_ARTIST, "YSR · "+RadioCatalog.STATIONS.get(station)).putLong(MediaMetadata.METADATA_KEY_DURATION,slot==null?0:slot.track.duration).build());
        session.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY|PlaybackState.ACTION_PAUSE|PlaybackState.ACTION_PLAY_PAUSE|PlaybackState.ACTION_STOP).setState(state,pos,state==PlaybackState.STATE_PLAYING?1:0).build());
        if(foreground||!title.isEmpty())getSystemService(NotificationManager.class).notify(NOTICE,notification());
        Intent i=new Intent(UPDATE).setPackage(getPackageName());i.putExtra("station",station);i.putExtra("title",title);i.putExtra("status",status);i.putExtra("listening",listening);
        if(catalog!=null){Map<String,String> stations=RadioCatalog.STATIONS;String[] keys=new String[stations.size()];int[] counts=new int[keys.length];int k=0;for(String s:stations.keySet()){keys[k]=s;Set<String> unique=new HashSet<>();for(RadioCatalog.Track t:catalog.queue(s,catalog.now()))if(!t.ad)unique.add(t.key());counts[k++]=unique.size();}i.putExtra("keys",keys);i.putExtra("counts",counts);}
        sendBroadcast(i);
    }
    @Override public IBinder onBind(Intent intent){return null;}
    @Override public void onDestroy(){destroyed=true;h.removeCallbacksAndMessages(null);releasePlayer();io.shutdownNow();manager.abandonAudioFocusRequest(focus);unregisterReceiver(noisy);session.setActive(false);session.release();getSystemService(NotificationManager.class).cancel(NOTICE);super.onDestroy();}
}
