package com.kunzite1.caliendarbook;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.graphics.Insets;
import android.os.Build;
import android.os.Bundle;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

public final class MainActivity extends Activity {
    // Local storage needs a stable origin. The HTML and all of its resources are packaged.
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private WebView calendar;

    @Override
    @SuppressLint("SetJavaScriptEnabled")
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                        | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        calendar = new WebView(this);
        calendar.setBackgroundColor(getColor(R.color.paper));
        root.addView(calendar);
        setContentView(root);

        WebSettings settings = calendar.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(true);
        settings.setJavaScriptEnabled(true);
        calendar.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return true;
            }
        });
        calendar.loadDataWithBaseURL(ORIGIN, readCalendar(), "text/html", null, ORIGIN);
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    private String readCalendar() {
        try (InputStream input = getAssets().open("index.html")) {
            ByteArrayOutputStream html = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int count;
            while ((count = input.read(buffer)) != -1) html.write(buffer, 0, count);
            return new String(html.toByteArray(), StandardCharsets.UTF_8);
        } catch (IOException error) {
            throw new IllegalStateException("无法加载内置月历", error);
        }
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        handleBack();
    }

    private void handleBack() {
        calendar.evaluateJavascript(
                "(() => {const sheet = document.querySelector('dialog[open]');"
                        + "if (sheet) sheet.close(); return !!sheet;})()",
                closed -> {
                    if (!"true".equals(closed) && !isDestroyed()) moveTaskToBack(true);
                });
    }

    @Override
    protected void onDestroy() {
        if (calendar.getParent() instanceof ViewGroup parent) parent.removeView(calendar);
        calendar.destroy();
        super.onDestroy();
    }
}
