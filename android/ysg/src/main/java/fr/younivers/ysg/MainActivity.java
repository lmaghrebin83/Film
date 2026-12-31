package fr.younivers.ysg;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
public final class MainActivity extends Activity {
 private static final String DASH="https://younivers-service.neighborlygem16.chatgpt.site/admin";
 private static final String REGIE="https://regie-ys-tv.neighborlygem16.chatgpt.site";
 private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
 @Override public void onCreate(Bundle b){super.onCreate(b);
  ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(0xff071426);
  LinearLayout root=new LinearLayout(this);root.setPadding(dp(24),dp(32),dp(24),dp(24));root.setOrientation(LinearLayout.VERTICAL);scroll.addView(root);setContentView(scroll);
  TextView title=new TextView(this);title.setText("YSG");title.setTypeface(Typeface.DEFAULT,Typeface.BOLD);title.setTextColor(0xffeac16e);title.setTextSize(48);root.addView(title);
  TextView desc=new TextView(this);desc.setText("Régie privée de Younivers");desc.setTextColor(0xffc2d6e5);desc.setTextSize(19);desc.setPadding(0,0,0,dp(22));root.addView(desc);
  button(root,"Tableau de bord",DASH,"Audience des trois applications et gestion propriétaire");
  button(root,"YST · Télévision",DASH+"?app=tv","Chaînes, noms, visibilité et accès à la programmation");
  button(root,"YSR · Radio",DASH+"?app=radio","Music, Info et Coran · catalogues audio et musique");
  button(root,"YSL · Bibliothèque",DASH+"?app=library","Œuvres, noms, liens et visibilité du catalogue");
  button(root,"Programmation TV",REGIE,"Brouillons, passages, replays et publications");
  TextView tip=new TextView(this);tip.setText("Connexion avec ton compte ChatGPT dans le navigateur. Les commandes et statistiques sont vérifiées côté serveur ; aucune autorisation n’est donnée par l’installation de l’application.");tip.setTextColor(0xffa7bed0);tip.setTextSize(14);tip.setPadding(0,dp(16),0,0);root.addView(tip);
 }
 private String safe(String x){return x;}
 private void button(LinearLayout root,String label,String url,String info){LinearLayout item=new LinearLayout(this);item.setOrientation(LinearLayout.VERTICAL);item.setPadding(dp(16),dp(15),dp(16),dp(15));GradientDrawable shape=new GradientDrawable();shape.setColor(0xff12283b);shape.setCornerRadius(dp(12));shape.setStroke(dp(1),0xff38596b);item.setBackground(shape);LinearLayout.LayoutParams lp=new LinearLayout.LayoutParams(-1,-2);lp.setMargins(0,0,0,dp(12));root.addView(item,lp);TextView t=new TextView(this);t.setText(label);t.setTextColor(0xfff0f7ff);t.setTextSize(19);t.setTypeface(Typeface.DEFAULT,Typeface.BOLD);item.addView(t);TextView sub=new TextView(this);sub.setText(info);sub.setTextColor(0xff9cb7ca);sub.setPadding(0,dp(6),0,0);item.addView(sub);item.setClickable(true);item.setFocusable(true);item.setOnClickListener(v->{try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}catch(Exception e){Toast.makeText(this,"Aucun navigateur disponible",Toast.LENGTH_LONG).show();}});}
    @Override protected void onResume(){super.onResume();fr.younivers.update.NativeUpdate.check(this);}
}
