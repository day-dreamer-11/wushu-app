package cn.wuying.learning;
import android.app.Activity;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import java.io.*;
import java.util.*;

public class MainActivity extends Activity {
 private WebView web; private PermissionRequest pending; private ValueCallback<Uri[]> chooser;
 private static final String ORIGIN="https://app.wuying.local";
 @Override public void onCreate(Bundle b){super.onCreate(b);web=new WebView(this);setContentView(web);
 WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(true);s.setMediaPlaybackRequiresUserGesture(false);
 web.setWebViewClient(new WebViewClient(){
 @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !ORIGIN.equals(r.getUrl().getScheme()+"://"+r.getUrl().getHost());}
 @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
 Uri u=r.getUrl();if(!"app.wuying.local".equals(u.getHost())||!"https".equals(u.getScheme()))return null;
 String p=u.getPath();if(p==null||p.equals("/"))p="/index.html";if(p.contains(".."))return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
 String mime=p.endsWith(".html")?"text/html":p.endsWith(".js")||p.endsWith(".mjs")?"text/javascript":p.endsWith(".css")?"text/css":p.endsWith(".wasm")?"application/wasm":p.endsWith(".svg")?"image/svg+xml":p.endsWith(".json")?"application/json":"application/octet-stream";
 try{return new WebResourceResponse(mime,"UTF-8",getAssets().open("www"+p));}catch(IOException e){return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
 }});
 web.setWebChromeClient(new WebChromeClient(){
 @Override public void onPermissionRequest(PermissionRequest r){runOnUiThread(()->{if(!ORIGIN.equals(r.getOrigin().toString())&&! (ORIGIN+"/").equals(r.getOrigin().toString())){r.deny();return;}if(!Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)){r.deny();return;}if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED)r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else{if(pending!=null)pending.deny();pending=r;requestPermissions(new String[]{Manifest.permission.CAMERA},10);}});}
 @Override public void onPermissionRequestCanceled(PermissionRequest r){if(pending==r)pending=null;}
 @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams p){if(chooser!=null)chooser.onReceiveValue(null);chooser=cb;Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.addCategory(Intent.CATEGORY_OPENABLE);i.setType("video/*");try{startActivityForResult(i,20);}catch(Exception e){chooser.onReceiveValue(null);chooser=null;}return true;}
 });web.loadUrl(ORIGIN+"/index.html");}
 @Override public void onRequestPermissionsResult(int code,String[] p,int[] g){super.onRequestPermissionsResult(code,p,g);if(code==10&&pending!=null){if(g.length>0&&g[0]==PackageManager.PERMISSION_GRANTED)pending.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});else pending.deny();pending=null;}}
 @Override protected void onActivityResult(int r,int c,Intent d){super.onActivityResult(r,c,d);if(r==20&&chooser!=null){chooser.onReceiveValue(c==RESULT_OK&&d!=null?new Uri[]{d.getData()}:null);chooser=null;}}
 @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
 @Override protected void onPause(){web.evaluateJavascript("if(typeof stop==='function')stop();",null);web.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
 @Override protected void onDestroy(){if(pending!=null)pending.deny();if(chooser!=null)chooser.onReceiveValue(null);web.destroy();super.onDestroy();}
}
