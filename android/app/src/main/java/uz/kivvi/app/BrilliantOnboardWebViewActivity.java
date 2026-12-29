package uz.kivvi.app;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.util.Log;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Brilliant Android 10.23.0 onboarding WebView + `window.brilliantBridge` protokoli.
 * JADX manbasi: defpackage/wj7.java, k07.java, rg7.java, m17.java, e36.java.
 * Hujjat: docs/agent-context/brilliant-onboard-bridge.md
 *
 * Faqat `?onboardMode=webview` / `VITE_ONBOARD_WEBVIEW=1` da ishga tushadi;
 * standart KIVVI onboardingiga ta'sir qilmaydi.
 */
public class BrilliantOnboardWebViewActivity extends AppCompatActivity {
    private static final String TAG = "BrilliantOnboardWV";
    public static final String EXTRA_URL = "url";
    public static final String EXTRA_COMPLETED = "completed";
    public static final String EXTRA_CLOSE_DESTINATION = "closeDestination";

    private WebView webView;
    private String closeDestinationJson = null;
    private boolean notificationPermission = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        String url = getIntent().getStringExtra(EXTRA_URL);
        if (url == null || !url.startsWith("https://brilliant.org/")) {
            Log.w(TAG, "Invalid onboard URL, finishing");
            finish();
            return;
        }

        webView = new WebView(this);
        setContentView(webView);
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        );

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setCacheMode(WebSettings.LOAD_DEFAULT);

        webView.addJavascriptInterface(new BrilliantBridge(), "brilliantBridge");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String targetUrl) {
                if (targetUrl != null && targetUrl.startsWith("https://brilliant.org/")) {
                    return false;
                }
                Log.d(TAG, "External navigation blocked: " + targetUrl);
                return true;
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onProgressChanged(WebView view, int progress) {
                // WebView yuklanishini kuzatish (hech qanday UI aralashuvi yo'q)
            }
        });
        webView.loadUrl(url);
    }

    private void dispatchToWeb(JSONObject message) {
        if (webView == null || message == null) return;
        String script = "window.dispatchEvent(new MessageEvent('message', { data: " + message.toString() + " }));"
            + "if (typeof window.__brilliantBridgeResponse === 'function') { window.__brilliantBridgeResponse(" + message.toString() + "); }";
        runOnUiThread(() -> webView.evaluateJavascript(script, null));
    }

    private JSONObject initResult() {
        JSONObject result = new JSONObject();
        try {
            JSONObject insets = new JSONObject();
            insets.put("top", "0px");
            insets.put("right", "0px");
            insets.put("bottom", "0px");
            insets.put("left", "0px");
            result.put("safeAreaInsets", insets);
            result.put("notificationPermission", notificationPermission);
            result.put("rating", new org.json.JSONArray());
            result.put("handled", true);
        } catch (JSONException e) {
            Log.e(TAG, "initResult error", e);
        }
        return result;
    }

    /** window.brilliantBridge.postMessage / send xabarlari shu yerga keladi. */
    public class BrilliantBridge {
        @JavascriptInterface
        public void postMessage(String raw) {
            if (raw == null) return;
            try {
                JSONObject msg = new JSONObject(raw);
                String event = msg.optString("event", "");
                JSONObject payload = msg.optJSONObject("payload");
                JSONObject response = new JSONObject();
                response.put("event", event);

                switch (event) {
                    case "handshake":
                    case "nux.ready":
                        response.put("data", initResult());
                        dispatchToWeb(response);
                        break;
                    case "showNotificationPrompt":
                        notificationPermission = checkNotificationPermission();
                        response.put("data", notificationPermission);
                        dispatchToWeb(response);
                        break;
                    case "showSocialAuth":
                        response.put("data", new JSONObject()
                            .put("authResult", "needs_more_info"));
                        dispatchToWeb(response);
                        break;
                    case "showRatingPrompt":
                        response.put("data", new JSONObject().put("handled", true));
                        dispatchToWeb(response);
                        break;
                    case "showNativePaywall":
                    case "showBugReport":
                    case "vibrate":
                        if ("vibrate".equals(event)) vibrate();
                        response.put("data", new JSONObject().put("handled", true));
                        dispatchToWeb(response);
                        break;
                    case "nux.close":
                        if (payload != null) closeDestinationJson = payload.toString();
                        finishWithResult(true);
                        break;
                    case "nux.clickedSignIn":
                    case "nux.userAuthenticated":
                    case "logEvent":
                    default:
                        Log.d(TAG, "Bridge event (no response): " + event + " " + raw);
                        break;
                }
            } catch (JSONException e) {
                Log.w(TAG, "Invalid bridge message: " + raw, e);
            }
        }

        @JavascriptInterface
        public void send(String raw) {
            postMessage(raw);
        }
    }

    private boolean checkNotificationPermission() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return true;
        return androidx.core.content.ContextCompat.checkSelfPermission(
            this, android.Manifest.permission.POST_NOTIFICATIONS
        ) == android.content.pm.PackageManager.PERMISSION_GRANTED;
    }

    private void vibrate() {
        Vibrator vibrator = (Vibrator) getSystemService(VIBRATOR_SERVICE);
        if (vibrator == null || !vibrator.hasVibrator()) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(VibrationEffect.createOneShot(20, VibrationEffect.DEFAULT_AMPLITUDE));
        } else {
            vibrator.vibrate(20);
        }
    }

    private void finishWithResult(boolean completed) {
        Intent data = new Intent()
            .putExtra(EXTRA_COMPLETED, completed);
        if (closeDestinationJson != null) {
            data.putExtra(EXTRA_CLOSE_DESTINATION, closeDestinationJson);
        }
        setResult(RESULT_OK, data);
        finish();
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            finishWithResult(false);
        }
    }

    @Override
    protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("brilliantBridge");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}
