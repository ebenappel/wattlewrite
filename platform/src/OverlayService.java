package au.iris.wattlewrite;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.provider.Settings;
import android.view.*;
import android.widget.*;
/**
 * Optional toggleable Floating Overlay bubble (SYSTEM_ALERT_WINDOW)
 * matching the in-app docked W (green/gold) + dark Mic pill on the left edge.
 */
public class OverlayService extends Service{
 static volatile boolean running=false;
 WindowManager wm; View pill; WindowManager.LayoutParams lp;
 int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
 public IBinder onBind(Intent i){return null;}
 Notification buildNotif(){
  Intent stop=new Intent(this,OverlayService.class).setAction("stop");
  Intent open=new Intent(this,Main.class);
  return new Notification.Builder(this,"overlay")
   .setContentTitle("WattleWrite floating assistant")
   .setContentText("Tap W to check text or Mic to dictate over any app.")
   .setSmallIcon(R.drawable.bell)
   .setOngoing(true)
   .setContentIntent(PendingIntent.getActivity(this,31,open,PendingIntent.FLAG_IMMUTABLE))
   .addAction(0,"Hide bubble",PendingIntent.getService(this,32,stop,PendingIntent.FLAG_IMMUTABLE))
   .build();
 }
 public int onStartCommand(Intent i,int flags,int startId){
  if(i!=null&&"stop".equals(i.getAction())){stopSelf();return START_NOT_STICKY;}
  if(!Settings.canDrawOverlays(this)){stopSelf();return START_NOT_STICKY;}
  if(running)return START_STICKY;
  NotificationManager nm=getSystemService(NotificationManager.class);
  nm.createNotificationChannel(new NotificationChannel("overlay","Floating writing bubble",NotificationManager.IMPORTANCE_LOW));
  startForeground(84,buildNotif());
  running=true;
  showBubble();
  return START_STICKY;
 }
 void showBubble(){
  wm=(WindowManager)getSystemService(WINDOW_SERVICE);
  LinearLayout box=new LinearLayout(this);
  box.setOrientation(LinearLayout.VERTICAL);
  box.setGravity(Gravity.CENTER_HORIZONTAL);
  int pad=dp(5);
  box.setPadding(pad,pad,pad,pad);
  GradientDrawable bg=new GradientDrawable();
  bg.setColor(0xF5FFFFFF);
  bg.setCornerRadius(dp(99));
  bg.setStroke(dp(1),0xFFE5E7EB);
  box.setBackground(bg);
  box.setElevation(dp(8));

  // Green/gold circular W badge
  TextView wBtn=new TextView(this);
  wBtn.setText("W");
  wBtn.setTextSize(19);
  wBtn.setTypeface(Typeface.SERIF,Typeface.BOLD);
  wBtn.setTextColor(0xFFFDE68A);
  wBtn.setGravity(Gravity.CENTER);
  GradientDrawable wBg=new GradientDrawable();
  wBg.setShape(GradientDrawable.OVAL);
  wBg.setColor(0xFF0D6E5A);
  wBg.setStroke(dp(2),0xFFF5B82E);
  wBtn.setBackground(wBg);
  LinearLayout.LayoutParams wLp=new LinearLayout.LayoutParams(dp(46),dp(46));
  wLp.bottomMargin=dp(6);
  box.addView(wBtn,wLp);

  // Dark circular Mic button
  TextView mBtn=new TextView(this);
  mBtn.setText("\uD83C\uDFA4");
  mBtn.setTextSize(17);
  mBtn.setTextColor(Color.WHITE);
  mBtn.setGravity(Gravity.CENTER);
  GradientDrawable mBg=new GradientDrawable();
  mBg.setShape(GradientDrawable.OVAL);
  mBg.setColor(0xFF1E293B);
  mBtn.setBackground(mBg);
  box.addView(mBtn,new LinearLayout.LayoutParams(dp(46),dp(46)));

  lp=new WindowManager.LayoutParams(
   WindowManager.LayoutParams.WRAP_CONTENT,
   WindowManager.LayoutParams.WRAP_CONTENT,
   WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
   WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_LAYOUT_IN_SCREEN,
   PixelFormat.TRANSLUCENT
  );
  lp.gravity=Gravity.TOP|Gravity.START;
  lp.x=dp(8);
  lp.y=dp(260);

  attachDragAndClick(wBtn,()->launchPopup(false));
  attachDragAndClick(mBtn,()->launchPopup(true));
  pill=box;
  wm.addView(pill,lp);
 }
 void attachDragAndClick(View target,Runnable onTap){
  target.setOnTouchListener(new View.OnTouchListener(){
   int startX,startY; float rawX,rawY; boolean moved;
   public boolean onTouch(View v,MotionEvent e){
    switch(e.getAction()){
     case MotionEvent.ACTION_DOWN:
      startX=lp.x;startY=lp.y;rawX=e.getRawX();rawY=e.getRawY();moved=false;return true;
     case MotionEvent.ACTION_MOVE:
      int dx=Math.round(e.getRawX()-rawX),dy=Math.round(e.getRawY()-rawY);
      if(Math.abs(dx)>dp(6)||Math.abs(dy)>dp(6)){
       moved=true;lp.x=Math.max(0,startX+dx);lp.y=Math.max(dp(48),startY+dy);
       if(wm!=null&&pill!=null)wm.updateViewLayout(pill,lp);
      }
      return true;
     case MotionEvent.ACTION_UP:
      if(!moved)onTap.run();
      return true;
    }
    return false;
   }
  });
 }
 void launchPopup(boolean dictate){
  Intent pop=new Intent(this,PopupActivity.class)
   .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP)
   .putExtra("wattle_dictate",dictate);
  startActivity(pop);
 }
 public void onDestroy(){
  running=false;
  if(wm!=null&&pill!=null){try{wm.removeView(pill);}catch(Exception ignored){}pill=null;}
  stopForeground(true);
  super.onDestroy();
 }
}
