package fr.younivers.ysr;

import org.json.*;
import java.net.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.*;
import java.util.*;

final class RadioCatalog {
    static final String BASE="https://lmaghrebin83.github.io/Film/ys-tv/";
    static final long EPOCH=Instant.parse("2026-01-01T00:00:00Z").toEpochMilli();
    static final LocalDate PERIOD_ANCHOR=LocalDate.of(2026,12,29);
    static final ZoneId PARIS=ZoneId.of("Europe/Paris");
    static final int MINIMUM_TARGET=50;
    static final String SERVICE="https://younivers-service.neighborlygem16.chatgpt.site";
    static final LinkedHashMap<String,String> DEFAULT_STATIONS=new LinkedHashMap<>();
    static volatile Map<String,String> STATIONS;
    static final boolean CONSOLIDATED=true;
    static boolean publicStation(String s){return !CONSOLIDATED||"general".equals(s)||"info".equals(s)||"coran".equals(s);}
    static volatile String appName="YSR";
    static {
        String[][] names={{"general","Music"},{"oriental","Oriental"},{"rap_rnb","Rap & RnB"},{"pop_kpop","Pop & K-Pop"},{"original","Original"},{"generations","Générations"},{"world","World"},{"electro","Electro"},{"rock","Rock"},{"jazz_classique","Jazz & Classique"},{"maroc","Musique marocaine"},{"amazigh","Musique amazighe"},{"gnawa","Gnawa"},{"rai","Raï"},{"reggae","Reggae"},{"afro","Afro"},{"salsa","Salsa"},{"flamenco","Flamenco"},{"country","Country"},{"blues","Blues"},{"soul","Soul"},{"funk","Funk"},{"disco","Disco"},{"chanson_francaise","Chanson française"},{"jazz","Jazz"},{"classique","Classique"},{"info","Info"},{"religion","Religion"},{"detente","Détente"},{"instrumental","Instrumental"},{"coran","Coran"},{"anachid","Anachid"}};
        for(String[] pair:names)DEFAULT_STATIONS.put(pair[0],pair[1]);
        LinkedHashMap<String,String> visible=new LinkedHashMap<>();for(Map.Entry<String,String> e:DEFAULT_STATIONS.entrySet())if(publicStation(e.getKey()))visible.put(e.getKey(),e.getValue());
        STATIONS=Collections.unmodifiableMap(visible);
    }
    static class Track {
        String id,title,artist,genre,category,station,url;long duration;boolean original,instrumental,ad;int year,quranOrder;
        Track(JSONObject x,String station,String category,String url,boolean ad){
            id=x.optString("id");title=x.optString("title");artist=x.optString("artist",x.optString("artistName",x.optString("artist_name")));genre=x.optString("genre")+" "+x.optString("musicGenre")+" "+x.optString("music_genre");
            this.category=category;this.station=station;this.url=url;this.ad=ad;
            duration=Math.round(x.optDouble("durationSeconds",x.optDouble("duration",0))*1000);original=x.optBoolean("ownerOriginal")||x.optBoolean("isOriginal");
            String tags=x.optString("tags");String m=norm(title+" "+genre+" "+x.optString("generationSource")+" "+x.optString("vocalType")+" "+tags);
            instrumental="instrumental".equals(station)||x.optBoolean("instrumental")||(x.has("hasVocals")&&!x.optBoolean("hasVocals",true))||id.startsWith("ystv-ys-studio-")||m.matches(".*\\b(instrumental(e|es|s)?|karaoke|sans voix|sans paroles|no vocals|backing track|type beat|piano solo)\\b.*");
            year=x.optInt("releaseYear",x.optInt("release_year",x.optInt("year")));quranOrder=x.optInt("quranOrder");
        }
        String key(){return norm(title)+"|"+norm(artist);}
    }
    static class Slot {
        final Track track;final long start,end;
        Slot(Track track,long start,long end){this.track=track;this.start=start;this.end=end;}
    }
    final ArrayList<Track> tracks=new ArrayList<>(),ads=new ArrayList<>();
    long offset=0;
    long now(){return System.currentTimeMillis()+offset;}
    static String norm(String s){return Normalizer.normalize(s==null?"":s,Normalizer.Form.NFD).replaceAll("\\p{M}","").trim().toLowerCase(Locale.ROOT).replaceAll("\\s+"," ");}
    static String category(String station){if("general".equals(station))return "musique";if("oriental".equals(station))return "musique_orient";if("international".equals(station))return "musique_international";return "musique_"+station;}
    static boolean musical(String s){return !Arrays.asList("info","religion","detente","instrumental","coran","anachid").contains(s);}
    static boolean publicRating(JSONObject x){return Arrays.asList("","TP","10","12").contains(x.optString("ageRating","").replace("-","").replace("−",""));}
    static boolean legal(JSONObject x){return x.optBoolean("ownerOriginal")||x.optBoolean("distributionAuthorized");}
    static String path(JSONObject x){String p=x.optString("path");return p.matches("(music|radio|ads)/[a-z0-9][a-z0-9-]*\\.(mp3|m4a|aac|ogg|opus|wav|mp4)")?p:null;}
    static JSONObject fetch(String file) throws Exception {
        HttpURLConnection c=(HttpURLConnection)new URL(BASE+file).openConnection();
        c.setConnectTimeout(6000);c.setReadTimeout(7000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);
        try{
            if(c.getResponseCode()!=200)throw new IOException(file+" "+c.getResponseCode());
            try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){byte[] b=new byte[8192];int n;while((n=in.read(b))>=0){out.write(b,0,n);if(out.size()>24*1024*1024)throw new IOException("Catalogue trop volumineux");}return new JSONObject(out.toString("UTF-8"));}
        }finally{c.disconnect();}
    }
    static void refreshRegistry(){
        HttpURLConnection c=null;
        try{
            c=(HttpURLConnection)new URL(SERVICE+"/v1/registry").openConnection();c.setConnectTimeout(2500);c.setReadTimeout(3000);c.setUseCaches(false);
            if(c.getResponseCode()!=200)return;
            ByteArrayOutputStream out=new ByteArrayOutputStream();try(InputStream in=c.getInputStream()){byte[] b=new byte[4096];int n;while((n=in.read(b))>=0){out.write(b,0,n);if(out.size()>300000)return;}}
            JSONObject config=new JSONObject(out.toString("UTF-8"));JSONArray rows=config.optJSONArray("radio");if(rows==null||rows.length()>500)return;
            LinkedHashMap<String,String> updated=new LinkedHashMap<>();
            Map<String,JSONObject> entries=new HashMap<>();for(int i=0;i<rows.length();i++){JSONObject x=rows.optJSONObject(i);if(x!=null)entries.put(x.optString("id"),x);}
            for(Map.Entry<String,String> base:DEFAULT_STATIONS.entrySet()){if(!publicStation(base.getKey()))continue;JSONObject x=entries.get(base.getKey());if(CONSOLIDATED||x==null||x.optBoolean("visible",true)){String t=CONSOLIDATED||x==null?base.getValue():x.optString("title",base.getValue());if(t.length()==0||t.length()>75)t=base.getValue();updated.put(base.getKey(),t.replaceFirst("^YSR\\s+",""));}}
            for(int i=0;i<rows.length();i++){JSONObject x=rows.optJSONObject(i);if(x==null)continue;String id=x.optString("id"),t=x.optString("title");if(publicStation(id)&&id.matches("custom_[a-z0-9]{12}")&&x.optBoolean("custom")&&x.optBoolean("visible",true)&&!t.isEmpty()&&t.length()<=75)updated.put(id,t);}
            JSONObject apps=config.optJSONObject("apps");if(apps!=null){String title=apps.optString("radio","YSR");if(title.length()>0&&title.length()<=75)appName=title;}
            STATIONS=Collections.unmodifiableMap(updated);
        }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
    }
    static void audience(String kind,String channel){
        HttpURLConnection c=null;try{
            JSONObject body=new JSONObject().put("surface","ysr_android").put("kind",kind).put("channel",channel);
            c=(HttpURLConnection)new URL(SERVICE+"/v1/measure").openConnection();c.setConnectTimeout(2000);c.setReadTimeout(2000);c.setRequestMethod("POST");c.setDoOutput(true);c.setRequestProperty("Content-Type","application/json");byte[] bytes=body.toString().getBytes(StandardCharsets.UTF_8);c.setFixedLengthStreamingMode(bytes.length);
            try(OutputStream out=c.getOutputStream()){out.write(bytes);}c.getResponseCode();
        }catch(Exception ignored){}finally{if(c!=null)c.disconnect();}
    }
    static RadioCatalog load() throws Exception {
        refreshRegistry();
        RadioCatalog c=new RadioCatalog();int success=0;
        for(String name:new String[]{"music.json","radio.json","ads.json"}){
            try{
                JSONArray list=fetch(name).optJSONArray("items");if(list==null)continue;success++;
                for(int k=0;k<list.length();k++){
                    JSONObject x=list.optJSONObject(k);if(x==null||!x.optBoolean("published")||!publicRating(x))continue;
                    String p=path(x);if(p==null)continue;
                    boolean ad=name.equals("ads.json");if(!ad&&!legal(x))continue;
                    String station=x.optString("station", "");String cat=name.equals("radio.json")?category(station):x.optString("category");
                    if("religion".equals(station)&&!"coran".equals(x.optString("religionType")))continue;
                    Track t=new Track(x,station,cat,BASE+p,ad);
                    if(t.duration<=0||t.duration>86400000||t.title.isEmpty())continue;
                    if(ad){if("publicite".equals(x.optString("category"))&&t.duration<=60000&&x.optString("ageRating").equals("TP")&&(x.optString("campaign").equals("htm")||x.optString("campaign").equals("you-tex")||norm(t.title).matches("htm services|you ?&? ?tex")))c.ads.add(t);}
                    else c.tracks.add(t);
                }
            }catch(Exception ignored){}
        }
        // Réutilise les 114 références déjà publiées sur la radio web, sans ajout de récitation.
        try {
            JSONArray list=fetch("quran-radio.json").getJSONArray("items");
            ArrayList<Track> quran=new ArrayList<>();
            if(list.length()!=114)throw new IOException("Catalogue Coran incomplet");
            for(int k=0;k<list.length();k++){
                JSONObject x=list.getJSONObject(k);String url=x.getString("url");
                URI u=new URI(url);
                if(x.optInt("quranOrder")!=k+1||!"coran".equals(x.optString("station"))||!x.optBoolean("published")||!legal(x)||!"CC0 1.0".equals(x.optString("license"))||!"https".equals(u.getScheme())||!"upload.wikimedia.org".equals(u.getHost())||!u.getPath().startsWith("/wikipedia/commons/"))throw new IOException("Référence Coran invalide");
                Track t=new Track(x,"coran","religion_coran_audio",url,false);
                if(t.duration<=0||t.duration>86400000)throw new IOException("Durée Coran invalide");
                quran.add(t);
            }
            c.tracks.addAll(quran);success++;
        }catch(Exception ignored){}
        if(success==0)throw new IOException("Catalogue inaccessible");
        try {
            long sent=System.currentTimeMillis();HttpURLConnection con=(HttpURLConnection)new URL(BASE+"clock.json?t="+sent).openConnection();con.setConnectTimeout(2000);con.setReadTimeout(2000);con.setUseCaches(false);
            if(con.getResponseCode()==200){long received=System.currentTimeMillis(),date=con.getDate();int age=con.getHeaderFieldInt("Age",0);
                if(date>0&&age>=0&&age<=2&&received-sent<3000)c.offset=date+500+age*1000-(sent+received)/2;}
            con.disconnect();
        }catch(Exception ignored){}
        return c;
    }
    static boolean word(String s,String regex){return norm(s).matches(".*\\b("+regex+")\\b.*");}
    static boolean extra(String station,Track t){
        if(t.category.equals(category(station)))return true;
        String m=t.genre;
        switch(station){
            case "maroc":return word(m,"marocain|marocaine|maroc|moroccan|chaabi marocain|malhoun|melhoun");
            case "amazigh":return word(m,"amazigh[e]?|berbere|berber|tamazight|tachlhit|tachelhit|tarifit|rifain");
            case "gnawa":return word(m,"gnawa|gnaoua|gnaaoua|gnaua|guembri");
            case "rai":return word(m,"rai");
            case "reggae":return word(m,"reggae|dancehall|ska");
            case "afro":return word(m,"afrobeat[s]?|afropop|afro house|amapiano|soukous|highlife|afro fusion");
            case "salsa":return word(m,"salsa|son cubano|mambo|timba");
            case "flamenco":return word(m,"flamenco|rumba flamenca|sevillanas|bulerias");
            case "country":return word(m,"country|bluegrass|honky tonk|americana");
            case "blues":return word(m,"blues|rhythm and blues");
            case "soul":return word(m,"soul|neo soul|motown");
            case "funk":return word(m,"funk|p funk|funk rock");
            case "disco":return word(m,"disco|nu disco|italo disco");
            case "chanson_francaise":return word(m,"chanson francaise|chanson francophone|variete francaise|varietes francaises");
            case "jazz":return word(m,"jazz|bebop|swing");
            case "classique":return word(m,"classique|classical|baroque");
        }return false;
    }
    static boolean anyExtra(Track t,String... ids){for(String id:ids)if(extra(id,t))return true;return false;}
    static boolean matches(String s,Track t){
        if("coran".equals(s))return "coran".equals(t.station)&&t.quranOrder>=1&&t.quranOrder<=114;
        if(CONSOLIDATED&&"general".equals(s))return !"info".equals(t.station)&&!"coran".equals(t.station)&&!"religion".equals(t.station)&&!t.category.startsWith("religion_coran");
        if("instrumental".equals(s))return t.instrumental;
        if(t.instrumental)return false;
        if(!musical(s))return s.equals(t.station);
        if(!t.category.startsWith("musique")||(!t.station.isEmpty()&&!musical(t.station)&&!"international".equals(t.station)))return false;
        if("general".equals(s))return true;
        if("original".equals(s))return t.original;
        if(t.category.equals(category(s)))return true;
        switch(s){
            case "oriental":return anyExtra(t,"maroc","amazigh","gnawa","rai");
            case "rap_rnb":return extra("soul",t);
            case "world":return anyExtra(t,"maroc","amazigh","gnawa","rai","reggae","afro","salsa","flamenco")||word(t.genre,"afrobeat[s]?|afropop|reggae|dancehall|zouk|salsa|soukous|bachata|merengue|samba|bossa nova|world music|kizomba");
            case "jazz_classique":return anyExtra(t,"jazz","classique","blues");
            case "generations":return t.year>=1970&&t.year<=2009;
            case "electro":return word(t.genre,"electro|electronic|electronique|techno|house|edm|trance|jersey club|drum and bass|dubstep|dance music|synthwave");
            case "rock":return word(t.genre,"rock|metal|punk|grunge|hard rock");
            default:return extra(s,t);
        }
    }
    static long hash(String s){int h=0x811c9dc5;for(int at=0;at<s.length();){int cp=s.codePointAt(at);h^=s.charAt(at);h*=16777619;at+=Character.charCount(cp);}return Integer.toUnsignedLong(h);}
    static long period(long now){return Math.floorDiv(Instant.ofEpochMilli(now).atZone(PARIS).toLocalDate().toEpochDay()-PERIOD_ANCHOR.toEpochDay(),3);}
    List<Track> queue(String station,long now){
        LinkedHashMap<String,Track> distinct=new LinkedHashMap<>();for(Track t:tracks)if(matches(station,t))distinct.putIfAbsent(t.key(),t);
        ArrayList<Track> ordered=new ArrayList<>(distinct.values());
        if("coran".equals(station)){ordered.sort(Comparator.comparingInt(t->t.quranOrder));return ordered.size()==114?ordered:Collections.emptyList();}
        String channel=musical(station)?category(station):station;
        ordered.sort((a,b)->{int cmp=Long.compare(hash(channel+"|"+a.key()),hash(channel+"|"+b.key()));return cmp!=0?cmp:a.key().compareTo(b.key());});
        int n=ordered.size();if(n==0)return ordered;
        boolean music=musical(station)||"instrumental".equals(station);int count=n;
        long day=music?period(now):0;int step=count>MINIMUM_TARGET?MINIMUM_TARGET:1,start=(int)Math.floorMod(day*step+hash(channel),n);
        ArrayList<Track> chosen=new ArrayList<>();for(int i=0;i<count;i++)chosen.add(ordered.get((start+i)%n));
        if(!musical(station)||ads.isEmpty())return chosen;
        // A maximum of two sponsor campaigns, never counted among the music tracks.
        ArrayList<Track> spots=new ArrayList<>();for(String label:new String[]{"htm","you"}){Track winner=null;for(Track ad:ads)if(norm(ad.title).contains(label)&&(winner==null||ad.id.compareTo(winner.id)>0))winner=ad;if(winner!=null)spots.add(winner);}
        if(spots.isEmpty())return chosen;
        int breaks=(count+4)/5,laps=spots.size()>1&&breaks%spots.size()!=0?spots.size():1,cursor=(int)Math.floorMod(day,spots.size());
        ArrayList<Track> withAds=new ArrayList<>();for(int lap=0;lap<laps;lap++)for(int i=0;i<count;i++){withAds.add(chosen.get(i));if((i+1)%5==0||i==count-1)withAds.add(spots.get(cursor++%spots.size()));}return withAds;
    }
    Slot current(String station,long time){
        List<Track> q=queue(station,time);long total=0;for(Track t:q)total+=t.duration;if(total<=0)return null;
        long offset=Math.floorMod(time-EPOCH,total);
        for(Track t:q){if(offset<t.duration)return new Slot(t,time-offset,time-offset+t.duration);offset-=t.duration;}return null;
    }
}
