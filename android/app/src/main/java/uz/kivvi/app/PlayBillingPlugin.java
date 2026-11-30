package uz.kivvi.app;

import android.app.Activity;
import android.util.Log;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.json.JSONException;

/**
 * Capacitor bridge for Google Play Billing Library v8.
 *
 * Security / trust boundary:
 *  - Client initiates the Play Billing flow and receives a purchaseToken.
 *  - Client NEVER grants entitlement locally; it sends purchaseToken to KIVVI backend
 *    (POST /api/payments/google-play/verify) for Google Play Developer API verification.
 *  - Only after backend verification succeeds does the client call finishPurchase().
 */
@CapacitorPlugin(name = "PlayBilling")
public class PlayBillingPlugin extends Plugin implements PurchasesUpdatedListener {
    private static final String TAG = "KivviPlayBilling";

    private BillingClient billingClient;
    private PluginCall pendingPurchaseCall;

    @Override
    public void load() {
        super.load();
        ensureBillingClient();
    }

    @Override
    protected void handleOnDestroy() {
        if (billingClient != null) {
            try {
                billingClient.endConnection();
            } catch (Exception e) {
                Log.w(TAG, "endConnection error: " + e.getMessage());
            }
            billingClient = null;
        }
        pendingPurchaseCall = null;
        super.handleOnDestroy();
    }

    private synchronized void ensureBillingClient() {
        if (billingClient != null) return;
        billingClient = BillingClient.newBuilder(getContext())
            .setListener(this)
            .enablePendingPurchases(
                PendingPurchasesParams.newBuilder()
                    .enableOneTimeProducts()
                    .build()
            )
            .enableAutoServiceReconnection()
            .build();
    }

    private interface ReadyCallback {
        void onReady();
        void onError(int code, String message);
    }

    private void runWhenReady(ReadyCallback cb) {
        ensureBillingClient();
        if (billingClient.isReady()) {
            cb.onReady();
            return;
        }
        billingClient.startConnection(new BillingClientStateListener() {
            @Override
            public void onBillingSetupFinished(@NonNull BillingResult result) {
                if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                    cb.onReady();
                } else {
                    cb.onError(result.getResponseCode(), result.getDebugMessage());
                }
            }

            @Override
            public void onBillingServiceDisconnected() {
                Log.d(TAG, "Play Billing service disconnected (auto-reconnection enabled)");
            }
        });
    }

    private String resolveProductType(@Nullable String raw) {
        return "subs".equalsIgnoreCase(raw)
            ? BillingClient.ProductType.SUBS
            : BillingClient.ProductType.INAPP;
    }

    @PluginMethod
    public void isReady(PluginCall call) {
        runWhenReady(new ReadyCallback() {
            @Override
            public void onReady() {
                JSObject ret = new JSObject();
                ret.put("ready", true);
                call.resolve(ret);
            }

            @Override
            public void onError(int code, String message) {
                JSObject ret = new JSObject();
                ret.put("ready", false);
                ret.put("code", code);
                ret.put("message", message);
                call.resolve(ret);
            }
        });
    }

    @PluginMethod
    public void queryProducts(PluginCall call) {
        JSArray idsArray = call.getArray("productIds");
        if (idsArray == null || idsArray.length() == 0) {
            call.reject("productIds is required");
            return;
        }
        String productType = resolveProductType(call.getString("productType", "inapp"));

        List<QueryProductDetailsParams.Product> products = new ArrayList<>();
        for (int i = 0; i < idsArray.length(); i++) {
            try {
                String id = idsArray.getString(i);
                if (id != null && !id.trim().isEmpty()) {
                    products.add(
                        QueryProductDetailsParams.Product.newBuilder()
                            .setProductId(id.trim())
                            .setProductType(productType)
                            .build()
                    );
                }
            } catch (JSONException ignored) {
            }
        }

        if (products.isEmpty()) {
            call.reject("No valid productIds provided");
            return;
        }

        runWhenReady(new ReadyCallback() {
            @Override
            public void onReady() {
                QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(products)
                    .build();

                billingClient.queryProductDetailsAsync(params, (billingResult, queryResult) -> {
                    if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        call.reject("queryProductDetails failed: " + billingResult.getDebugMessage());
                        return;
                    }

                    JSArray out = new JSArray();
                    List<ProductDetails> detailsList = queryResult.getProductDetailsList();
                    if (detailsList != null) {
                        for (ProductDetails pd : detailsList) {
                            JSObject item = new JSObject();
                            item.put("productId", pd.getProductId());
                            item.put("productType", pd.getProductType());
                            item.put("title", pd.getTitle());
                            item.put("description", pd.getDescription());

                            if (BillingClient.ProductType.INAPP.equals(pd.getProductType())) {
                                ProductDetails.OneTimePurchaseOfferDetails offer = pd.getOneTimePurchaseOfferDetails();
                                if (offer != null) {
                                    item.put("formattedPrice", offer.getFormattedPrice());
                                    item.put("priceAmountMicros", offer.getPriceAmountMicros());
                                    item.put("priceCurrencyCode", offer.getPriceCurrencyCode());
                                }
                            } else {
                                List<ProductDetails.SubscriptionOfferDetails> subOffers = pd.getSubscriptionOfferDetails();
                                if (subOffers != null && !subOffers.isEmpty()) {
                                    ProductDetails.SubscriptionOfferDetails firstOffer = subOffers.get(0);
                                    item.put("offerToken", firstOffer.getOfferToken());
                                    List<ProductDetails.PricingPhase> phases = firstOffer.getPricingPhases().getPricingPhaseList();
                                    if (!phases.isEmpty()) {
                                        ProductDetails.PricingPhase phase = phases.get(0);
                                        item.put("formattedPrice", phase.getFormattedPrice());
                                        item.put("priceAmountMicros", phase.getPriceAmountMicros());
                                        item.put("priceCurrencyCode", phase.getPriceCurrencyCode());
                                    }
                                }
                            }
                            out.put(item);
                        }
                    }

                    JSObject ret = new JSObject();
                    ret.put("products", out);
                    call.resolve(ret);
                });
            }

            @Override
            public void onError(int code, String message) {
                call.reject("Billing unavailable (" + code + "): " + message);
            }
        });
    }

    @PluginMethod
    public void purchase(PluginCall call) {
        String productId = call.getString("productId");
        if (productId == null || productId.trim().isEmpty()) {
            call.reject("productId is required");
            return;
        }
        String productType = resolveProductType(call.getString("productType", "inapp"));
        String obfuscatedAccountId = call.getString("obfuscatedAccountId");

        Activity activity = getActivity();
        if (activity == null) {
            call.reject("Activity unavailable");
            return;
        }
        if (pendingPurchaseCall != null) {
            call.reject("Another purchase is already in progress");
            return;
        }

        runWhenReady(new ReadyCallback() {
            @Override
            public void onReady() {
                QueryProductDetailsParams.Product product = QueryProductDetailsParams.Product.newBuilder()
                    .setProductId(productId.trim())
                    .setProductType(productType)
                    .build();

                QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                    .setProductList(Collections.singletonList(product))
                    .build();

                billingClient.queryProductDetailsAsync(params, (billingResult, queryResult) -> {
                    if (billingResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        call.reject("Product lookup failed: " + billingResult.getDebugMessage());
                        return;
                    }

                    List<ProductDetails> list = queryResult.getProductDetailsList();
                    if (list == null || list.isEmpty()) {
                        call.reject("Product not found in Google Play: " + productId);
                        return;
                    }

                    ProductDetails pd = list.get(0);
                    BillingFlowParams.ProductDetailsParams.Builder productParamsBuilder =
                        BillingFlowParams.ProductDetailsParams.newBuilder()
                            .setProductDetails(pd);

                    if (BillingClient.ProductType.SUBS.equals(productType)) {
                        List<ProductDetails.SubscriptionOfferDetails> subOffers = pd.getSubscriptionOfferDetails();
                        if (subOffers == null || subOffers.isEmpty()) {
                            call.reject("No subscription offer available for: " + productId);
                            return;
                        }
                        productParamsBuilder.setOfferToken(subOffers.get(0).getOfferToken());
                    }

                    BillingFlowParams.Builder flowBuilder = BillingFlowParams.newBuilder()
                        .setProductDetailsParamsList(Collections.singletonList(productParamsBuilder.build()));

                    if (obfuscatedAccountId != null && !obfuscatedAccountId.trim().isEmpty()) {
                        flowBuilder.setObfuscatedAccountId(obfuscatedAccountId.trim());
                    }

                    pendingPurchaseCall = call;
                    activity.runOnUiThread(() -> {
                        BillingResult launchResult = billingClient.launchBillingFlow(activity, flowBuilder.build());
                        if (launchResult.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            PluginCall active = pendingPurchaseCall;
                            pendingPurchaseCall = null;
                            if (active != null) {
                                active.reject(
                                    "launchBillingFlow failed (" + launchResult.getResponseCode() + "): " + launchResult.getDebugMessage(),
                                    String.valueOf(launchResult.getResponseCode())
                                );
                            }
                        }
                    });
                });
            }

            @Override
            public void onError(int code, String message) {
                call.reject("Billing unavailable (" + code + "): " + message);
            }
        });
    }

    @Override
    public void onPurchasesUpdated(@NonNull BillingResult billingResult, @Nullable List<Purchase> purchases) {
        PluginCall active = pendingPurchaseCall;
        pendingPurchaseCall = null;

        int code = billingResult.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null && !purchases.isEmpty()) {
            Purchase purchase = purchases.get(0);
            if (active != null) {
                active.resolve(purchaseToJSObject(purchase));
            }
            return;
        }

        if (active != null) {
            if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
                active.reject("USER_CANCELED", "USER_CANCELED");
            } else {
                active.reject(
                    "Purchase failed (" + code + "): " + billingResult.getDebugMessage(),
                    String.valueOf(code)
                );
            }
        }
    }

    @PluginMethod
    public void finishPurchase(PluginCall call) {
        String purchaseToken = call.getString("purchaseToken");
        if (purchaseToken == null || purchaseToken.trim().isEmpty()) {
            call.reject("purchaseToken is required");
            return;
        }
        boolean consume = Boolean.TRUE.equals(call.getBoolean("consume", true));

        runWhenReady(new ReadyCallback() {
            @Override
            public void onReady() {
                if (consume) {
                    ConsumeParams params = ConsumeParams.newBuilder()
                        .setPurchaseToken(purchaseToken)
                        .build();
                    billingClient.consumeAsync(params, (result, outToken) -> {
                        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                            JSObject ret = new JSObject();
                            ret.put("ok", true);
                            ret.put("action", "consumed");
                            call.resolve(ret);
                        } else {
                            call.reject("consumeAsync failed: " + result.getDebugMessage());
                        }
                    });
                } else {
                    AcknowledgePurchaseParams params = AcknowledgePurchaseParams.newBuilder()
                        .setPurchaseToken(purchaseToken)
                        .build();
                    billingClient.acknowledgePurchase(params, result -> {
                        if (result.getResponseCode() == BillingClient.BillingResponseCode.OK) {
                            JSObject ret = new JSObject();
                            ret.put("ok", true);
                            ret.put("action", "acknowledged");
                            call.resolve(ret);
                        } else {
                            call.reject("acknowledgePurchase failed: " + result.getDebugMessage());
                        }
                    });
                }
            }

            @Override
            public void onError(int code, String message) {
                call.reject("Billing unavailable (" + code + "): " + message);
            }
        });
    }

    @PluginMethod
    public void queryPurchases(PluginCall call) {
        String productType = resolveProductType(call.getString("productType", "inapp"));
        runWhenReady(new ReadyCallback() {
            @Override
            public void onReady() {
                QueryPurchasesParams params = QueryPurchasesParams.newBuilder()
                    .setProductType(productType)
                    .build();
                billingClient.queryPurchasesAsync(params, (result, purchases) -> {
                    if (result.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                        call.reject("queryPurchases failed: " + result.getDebugMessage());
                        return;
                    }
                    JSArray out = new JSArray();
                    if (purchases != null) {
                        for (Purchase p : purchases) {
                            out.put(purchaseToJSObject(p));
                        }
                    }
                    JSObject ret = new JSObject();
                    ret.put("purchases", out);
                    call.resolve(ret);
                });
            }

            @Override
            public void onError(int code, String message) {
                call.reject("Billing unavailable (" + code + "): " + message);
            }
        });
    }

    private JSObject purchaseToJSObject(Purchase p) {
        JSObject obj = new JSObject();
        obj.put("purchaseToken", p.getPurchaseToken());
        obj.put("orderId", p.getOrderId());
        obj.put("packageName", p.getPackageName());
        obj.put("purchaseState", p.getPurchaseState());
        obj.put("acknowledged", p.isAcknowledged());
        obj.put("purchaseTime", p.getPurchaseTime());
        List<String> products = p.getProducts();
        obj.put("productId", products.isEmpty() ? "" : products.get(0));
        return obj;
    }
}
