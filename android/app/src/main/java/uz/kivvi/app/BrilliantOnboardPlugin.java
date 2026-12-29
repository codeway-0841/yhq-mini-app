package uz.kivvi.app;

import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import org.json.JSONException;

/** Capacitor bridge: React -> native Brilliant onboarding WebView. */
@CapacitorPlugin(name = "BrilliantOnboard")
public class BrilliantOnboardPlugin extends Plugin {

    @PluginMethod
    public void open(PluginCall call) {
        String url = call.getString("url");
        if (url == null || !url.startsWith("https://brilliant.org/welcome/")) {
            call.reject("Invalid Brilliant onboarding URL");
            return;
        }
        Intent intent = new Intent(getActivity(), BrilliantOnboardWebViewActivity.class);
        intent.putExtra(BrilliantOnboardWebViewActivity.EXTRA_URL, url);
        startActivityForResult(call, intent, "onOnboardResult");
    }

    @ActivityCallback
    private void onOnboardResult(PluginCall call, Intent data) {
        JSObject result = new JSObject();
        if (data == null) {
            result.put("completed", false);
            call.resolve(result);
            return;
        }
        boolean completed = data.getBooleanExtra(BrilliantOnboardWebViewActivity.EXTRA_COMPLETED, false);
        result.put("completed", completed);
        String closeDestination = data.getStringExtra(BrilliantOnboardWebViewActivity.EXTRA_CLOSE_DESTINATION);
        if (closeDestination != null) {
            try {
                result.put("closeDestination", new JSObject(closeDestination));
            } catch (JSONException e) {
                result.put("closeDestinationRaw", closeDestination);
            }
        }
        call.resolve(result);
    }
}
