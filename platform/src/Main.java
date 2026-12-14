package au.iris.wattlewrite;
import android.app.*;
import android.os.*;
import android.widget.*;
import android.content.*;
import android.net.Uri;
import android.webkit.*;
import android.view.*;
import android.provider.*;
import android.database.Cursor;
import android.graphics.Color;
import android.print.*;
import android.appwidget.*;
import java.util.*;
import java.io.*;
import org.json.*;
public class Main extends Activity{
 static final String ORIGIN="https://appassets.androidplatform.net/",IRIS="https://ebenappel.github.io/iris/";
 WebView web; LinearLayout root; String name,online; boolean ww,iris,fw,loaded,finished; ValueCallback<Uri[]> callback;
 SharedPreferences prefs; String queued="",saveName; byte[] saving; Uri shared;
 int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
 void note(String s){Toast.makeText(this,s,Toast.LENGTH_LONG).show();}
 void go(Intent i){try{startActivity(i);}catch(Exception ex){note("No matching app. Check that it is installed and enabled.");}}
 void browse(String s){go(new Intent(Intent.ACTION_VIEW,Uri.parse(s)));}
 void js(String s){if(loaded&&web.getUrl()!=null&&web.getUrl().startsWith(ORIGIN))web.evaluateJavascript(s,null);else queued=s;}
 void menu(String title,String[] list,java.util.function.IntConsumer run){new AlertDialog.Builder(this).setTitle(title).setItems(list,(d,i)->run.accept(i)).setNegativeButton("Close",null).show();}
 public void onCreate(Bundle state){
  super.onCreate(state);
  name=getApplicationInfo().loadLabel(getPackageManager()).toString();
  iris=name.equals("Iris");fw=name.equals("FileWorks");ww=name.equals("WattleWrite");
  online=ww?"https://ebenappel.github.io/wattlewrite/":iris?IRIS:fw?IRIS+"fileworks/":"https://ebenappel.github.io/cinevault/";
  prefs=getSharedPreferences("tools",0);
  // Clean white edge-to-edge interface — top blue bar completely removed
  Window w=getWindow();
  w.setStatusBarColor(Color.WHITE);
  w.setNavigationBarColor(Color.WHITE);
  root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(Color.WHITE);root.setFitsSystemWindows(true);setContentView(root);
  web=new WebView(this);root.addView(web,new LinearLayout.LayoutParams(-1,0,1));web.setBackgroundColor(Color.WHITE);
  WebSettings settings=web.getSettings();
  settings.setJavaScriptEnabled(true);
  settings.setDomStorageEnabled(true);
  settings.setAllowFileAccess(false);
  settings.setAllowContentAccess(false);
  settings.setSupportMultipleWindows(true);
  settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
  web.setWebViewClient(new WebViewClient(){
   public WebResourceResponse shouldInterceptRequest(WebView vw,WebResourceRequest req){
    Uri u=req.getUrl();if(!"appassets.androidplatform.net".equals(u.getHost()))return null;
    String path=u.getPath();if(path==null||!path.matches("/(index.html|icon.png|icon-[0-9]+.png|help/help-[0-9]+.webp|manifest.json)"))return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
    try{return new WebResourceResponse(path.endsWith("html")?"text/html":path.endsWith("png")?"image/png":path.endsWith("webp")?"image/webp":"application/json","UTF-8",getAssets().open(path.substring(1)));}catch(Exception e){return null;}
   }
   public boolean shouldOverrideUrlLoading(WebView vw,WebResourceRequest req){
    Uri u=req.getUrl();if(!req.isForMainFrame())return false;
    if(u.toString().startsWith(ORIGIN+"index.html"))return false;
    if(Arrays.asList("https","mailto","tel","ntfy").contains(u.getScheme()))go(new Intent(Intent.ACTION_VIEW,u));
    return true;
   }
   public void onPageFinished(WebView vw,String url){
    if(!url.startsWith(ORIGIN))return;
    loaded=true;
    js("window.IrisWrite&&IrisWrite.setOverlayState&&IrisWrite.setOverlayState("+(OverlayService.running?"true":"false")+")");
    if(!queued.isEmpty()){String s=queued;queued="";js(s);}
   }
  });
  web.setWebChromeClient(new WebChromeClient(){
   public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> out,FileChooserParams p){if(callback!=null)callback.onReceiveValue(null);callback=out;pick(12,p.getMode()==1);return true;}
   public boolean onCreateWindow(WebView v,boolean dialog,boolean user,Message result){if(!user)return false;WebView temp=new WebView(Main.this);temp.setWebViewClient(new WebViewClient(){public boolean shouldOverrideUrlLoading(WebView vw,WebResourceRequest r){if("https".equals(r.getUrl().getScheme()))browse(r.getUrl().toString());return true;}});((WebView.WebViewTransport)result.obj).setWebView(temp);result.sendToTarget();return true;}
  });
  web.setDownloadListener((url,agent,disposition,mime,size)->{if(url.startsWith("blob:")||url.startsWith("data:"))js("window.mobileSave("+JSONObject.quote(url)+",'Export')");else if(url.startsWith("https://"))browse(url);});
  web.loadUrl(ORIGIN+"index.html");
  handle(getIntent());
  root.postDelayed(pump,700);
 }
 void primary(){pick(11,false);}
 void handle(Intent i){
  if(i==null)return;
  String action=i.getAction();
  if(Intent.ACTION_VIEW.equals(action)||Intent.ACTION_EDIT.equals(action)){if(i.getData()!=null)receive(Collections.singletonList(i.getData()));return;}
  if(Intent.ACTION_SEND_MULTIPLE.equals(action)){ArrayList<Uri> a=i.getParcelableArrayListExtra(Intent.EXTRA_STREAM);if(a!=null)receive(a);return;}
  if(Intent.ACTION_SEND.equals(action)){
   Uri u=i.getParcelableExtra(Intent.EXTRA_STREAM);
   if(u!=null)receive(Collections.singletonList(u));
   else{CharSequence t=i.getCharSequenceExtra(Intent.EXTRA_TEXT);if(t!=null)js("IrisWrite.open("+JSONObject.quote(t.toString())+")");}
   return;
  }
  String openText=i.getStringExtra("wattle_open_text");
  if(openText!=null){js("IrisWrite.open("+JSONObject.quote(openText)+")");return;}
  if("quick".equals(action))primary();
  if("write".equals(action))js("IrisWrite.open('')");
  if("notes".equals(action))notes();
 }
 protected void onNewIntent(Intent i){super.onNewIntent(i);setIntent(i);handle(i);}
 void input(String title,String val,java.util.function.Consumer<String> done){EditText ed=new EditText(this);ed.setText(val);ed.setMinLines(2);ed.setMaxLines(8);ed.setPadding(dp(18),dp(10),dp(18),dp(10));new AlertDialog.Builder(this).setTitle(title).setView(ed).setPositiveButton("Continue",(d,i)->done.accept(ed.getText().toString().trim())).setNegativeButton("Cancel",null).show();}
 void notes(){String key="pad";input("Writing ideas",prefs.getString(key,""),s->{prefs.edit().putString(key,s).apply();Tile.refresh(this);note("Saved on this device");});}
 void pick(int code,boolean multi){try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE,multi).addFlags(1),code);}catch(Exception e){note("Document picker unavailable.");if(callback!=null){callback.onReceiveValue(null);callback=null;}}}
 void save(String filename,String mime,byte[] data){if(saving!=null){note("Finish the current save first.");return;}saving=data;saveName=filename;try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType(mime).addCategory(Intent.CATEGORY_OPENABLE).putExtra(Intent.EXTRA_TITLE,filename),14);}catch(Exception e){saving=null;note("No document provider.");}}
 void dictate(){
  try{
   Intent i=new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"en-AU");
   i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
   startActivityForResult(i,71);
  }catch(Exception e){note("Use the microphone on your keyboard instead.");}
 }
 void toggleOverlay(boolean wantOn){
  if(!wantOn){
   stopService(new Intent(this,OverlayService.class));
   prefs.edit().putBoolean("overlay",false).apply();
   js("window.IrisWrite&&IrisWrite.setOverlayState(false)");
   note("Floating WattleWrite bubble hidden.");
   return;
  }
  if(!Settings.canDrawOverlays(this)){
   new AlertDialog.Builder(this)
    .setTitle("Enable floating WattleWrite bubble")
    .setMessage("Allow WattleWrite to display over other apps to show the docked W + Mic pill on the left edge.")
    .setNegativeButton("Cancel",(d,k)->js("window.IrisWrite&&IrisWrite.setOverlayState(false)"))
    .setPositiveButton("Open settings",(d,k)->startActivityForResult(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())),72))
    .show();
   return;
  }
  startForegroundService(new Intent(this,OverlayService.class));
  prefs.edit().putBoolean("overlay",true).apply();
  js("window.IrisWrite&&IrisWrite.setOverlayState(true)");
  note("Floating WattleWrite bubble enabled.");
 }
 protected void onActivityResult(int code,int status,Intent result){
  super.onActivityResult(code,status,result);
  if(code==71){if(status==RESULT_OK&&result!=null){ArrayList<String> text=result.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);if(text!=null&&!text.isEmpty())js("IrisWrite.dictated("+JSONObject.quote(text.get(0))+")");}return;}
  if(code==72){if(Settings.canDrawOverlays(this))toggleOverlay(true);else js("window.IrisWrite&&IrisWrite.setOverlayState(false)");return;}
  ArrayList<Uri> list=new ArrayList<>();if(status==RESULT_OK&&result!=null){ClipData cd=result.getClipData();if(cd!=null){for(int n=0;n<cd.getItemCount();n++)list.add(cd.getItemAt(n).getUri());}else if(result.getData()!=null)list.add(result.getData());}
  if(code==12&&callback!=null){callback.onReceiveValue(list.isEmpty()?null:list.toArray(new Uri[0]));callback=null;return;}
  if(code==14){byte[] data=saving;saving=null;if(list.size()>0&&data!=null)new Thread(()->{try(OutputStream os=getContentResolver().openOutputStream(list.get(0),"wt")){os.write(data);runOnUiThread(()->note("Saved "+saveName));}catch(Exception e){runOnUiThread(()->note("Save failed. Check storage."));}}).start();return;}
  if(list.isEmpty())return;
  if(code==11)receive(list);
 }
 void receive(List<Uri> files){
  if(files.isEmpty())return;if(files.size()>16){note("Open up to 16 documents at a time.");return;}
  for(Uri u:files)if(u==null||!"content".equals(u.getScheme())){note("Choose a file through the system picker.");return;}
  shared=files.get(0);read(files);
 }
 void read(List<Uri> list){
  new Thread(()->{try{
   JSONArray all=new JSONArray();int total=0;
   for(Uri u:list){
    String n="document.txt";try(Cursor c=getContentResolver().query(u,new String[]{"_display_name"},null,null,null)){if(c!=null&&c.moveToFirst())n=c.getString(0);}
    ByteArrayOutputStream out=new ByteArrayOutputStream();
    try(InputStream is=getContentResolver().openInputStream(u)){byte[] buf=new byte[32768];int len;while((len=is.read(buf))>0){total+=len;if(total>16000000)throw new IOException("16 MB limit");out.write(buf,0,len);}}
    all.put(new JSONObject().put("name",n).put("mime",getContentResolver().getType(u)).put("data",android.util.Base64.encodeToString(out.toByteArray(),2)));
   }
   String script="window.mobileReceive("+all.toString()+",'')";runOnUiThread(()->js(script));
  }catch(Exception e){runOnUiThread(()->note("Cannot read file. 16 MB shared limit."));}}).start();
 }
 WebView printPage;
 void printHtml(String h){printPage=new WebView(this);printPage.getSettings().setBlockNetworkLoads(true);printPage.getSettings().setAllowFileAccess(false);printPage.getSettings().setAllowContentAccess(false);printPage.setWebViewClient(new WebViewClient(){public void onPageFinished(WebView vw,String url){((PrintManager)getSystemService(PRINT_SERVICE)).print(name,vw.createPrintDocumentAdapter(name),null);}});printPage.loadDataWithBaseURL(null,h,"text/html","UTF-8",null);}
 Runnable pump=new Runnable(){public void run(){
  if(finished)return;
  if(loaded&&saving==null&&web.getUrl()!=null&&web.getUrl().startsWith(ORIGIN)){
   web.evaluateJavascript("window.mobileQueue?.shift()||null",s->{
    if(s==null||s.equals("null"))return;
    try{
     JSONObject o=new JSONObject(s);
     if(o.has("error"))note(o.getString("error"));
     else if(o.has("dictate"))dictate();
     else if(o.has("overlay"))toggleOverlay(o.optBoolean("overlay",false));
     else if(o.has("html"))printHtml(o.getString("html"));
     else if(o.has("print"))((PrintManager)getSystemService(PRINT_SERVICE)).print(name,web.createPrintDocumentAdapter(name),null);
     else if(o.has("data"))save(o.getString("name"),o.getString("type"),android.util.Base64.decode(o.getString("data"),0));
    }catch(Exception e){note("Use the web version for this action.");}
   });
  }
  root.postDelayed(this,650);
 }};
 public void onBackPressed(){if(web.canGoBack())web.goBack();else moveTaskToBack(true);}
 protected void onPause(){root.removeCallbacks(pump);super.onPause();}
 protected void onResume(){super.onResume();root.removeCallbacks(pump);root.postDelayed(pump,500);}
 protected void onDestroy(){finished=true;root.removeCallbacks(pump);web.destroy();super.onDestroy();}
}
