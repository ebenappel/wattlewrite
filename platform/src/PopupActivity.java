package au.iris.wattlewrite;
import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import org.json.*;
/**
 * Compact floating pop-up activity for Android PROCESS_TEXT ("Check with WattleWrite")
 * and the optional Floating Overlay bubble (W + Mic).
 */
public class PopupActivity extends Activity{
 static final String ORIGIN="https://appassets.androidplatform.net/";
 WebView web; FrameLayout root; boolean loaded,finished,readOnly,isProcessText; String initialText="";
 void note(String s){Toast.makeText(this,s,Toast.LENGTH_SHORT).show();}
 void js(String s){if(loaded&&web.getUrl()!=null&&web.getUrl().startsWith(ORIGIN))web.evaluateJavascript(s,null);}
 public void onCreate(Bundle state){
  super.onCreate(state);
  Intent i=getIntent();
  isProcessText=Intent.ACTION_PROCESS_TEXT.equals(i.getAction());
  readOnly=i.getBooleanExtra(Intent.EXTRA_PROCESS_TEXT_READONLY,false);
  if(isProcessText){
   CharSequence cs=i.getCharSequenceExtra(Intent.EXTRA_PROCESS_TEXT);
   initialText=cs!=null?cs.toString():"";
  }else{
   String extra=i.getStringExtra("wattle_text");
   if(extra!=null)initialText=extra;
   else{
    ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
    if(cm!=null&&cm.hasPrimaryClip()&&cm.getPrimaryClip().getItemCount()>0){
     CharSequence clip=cm.getPrimaryClip().getItemAt(0).coerceToText(this);
     if(clip!=null)initialText=clip.toString();
    }
   }
  }
  root=new FrameLayout(this);
  root.setBackgroundColor(Color.TRANSPARENT);
  root.setFitsSystemWindows(true);
  setContentView(root);
  web=new WebView(this);
  web.setBackgroundColor(Color.TRANSPARENT);
  root.addView(web,new FrameLayout.LayoutParams(-1,-1));
  WebSettings s=web.getSettings();
  s.setJavaScriptEnabled(true);
  s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);
  s.setAllowContentAccess(false);
  s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView vw,WebResourceRequest req){
    Uri u=req.getUrl();if(!"appassets.androidplatform.net".equals(u.getHost()))return null;
    String path=u.getPath();if(path==null||!path.matches("/(index.html|icon.png|manifest.json)"))return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
    try{return new WebResourceResponse(path.endsWith("html")?"text/html":path.endsWith("png")?"image/png":"application/json","UTF-8",getAssets().open(path.substring(1)));}catch(Exception e){return null;}
   }
   public boolean shouldOverrideUrlLoading(WebView vw,WebResourceRequest req){return !req.getUrl().toString().startsWith(ORIGIN+"index.html");}
   public void onPageFinished(WebView vw,String url){
    if(!url.startsWith(ORIGIN))return;
    loaded=true;
    js("window.IrisWrite&&IrisWrite.openPopup("+JSONObject.quote(initialText)+",{readonly:"+(readOnly?"true":"false")+",android:true})");
   }
  });
  web.loadUrl(ORIGIN+"index.html?mode=popup&android=1&readonly="+(readOnly?"1":"0"));
  root.postDelayed(pump,350);
  if(i.getBooleanExtra("wattle_dictate",false)){
   root.postDelayed(this::startDictation,250);
  }
 }
 void startDictation(){
  try{
   Intent d=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
   d.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
   d.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"en-AU");
   d.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
   startActivityForResult(d,79);
  }catch(Exception e){note("Speech dictation unavailable on this device.");}
 }
 protected void onActivityResult(int code,int res,Intent data){
  super.onActivityResult(code,res,data);
  if(code==79&&res==RESULT_OK&&data!=null){
   ArrayList<String> list=data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
   if(list!=null&&!list.isEmpty()){
    String spoken=list.get(0);
    initialText=initialText.isEmpty()?spoken:initialText+" "+spoken;
    js("window.IrisWrite&&IrisWrite.dictated("+JSONObject.quote(spoken)+")");
   }
  }
 }
 void copyToClip(String text){
  ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
  if(cm!=null)cm.setPrimaryClip(ClipData.newPlainText("WattleWrite",text));
 }
 Runnable pump=new Runnable(){public void run(){
  if(finished)return;
  if(loaded&&web.getUrl()!=null&&web.getUrl().startsWith(ORIGIN)){
   web.evaluateJavascript("window.mobileQueue?.shift()||null",s->{
    if(s==null||s.equals("null"))return;
    try{
     JSONObject o=new JSONObject(s);
     if(o.has("replaceText")){
      String fixed=o.getString("replaceText");
      if(isProcessText&&!readOnly){
       setResult(RESULT_OK,new Intent().putExtra(Intent.EXTRA_PROCESS_TEXT,fixed));
      }else{
       copyToClip(fixed);note("Fixed text copied to clipboard.");
      }
      finish();
     }else if(o.has("copyText")){
      copyToClip(o.getString("copyText"));note("Copied to clipboard.");finish();
     }else if(o.has("openFullText")){
      Intent m=new Intent(PopupActivity.this,Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra("wattle_open_text",o.getString("openFullText"));
      startActivity(m);finish();
     }else if(o.has("closePopup")){
      finish();
     }
    }catch(Exception ignored){}
   });
  }
  root.postDelayed(this,350);
 }};
 protected void onDestroy(){finished=true;root.removeCallbacks(pump);web.destroy();super.onDestroy();}
}
