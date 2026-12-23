package com.dsh.deepseekchat;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.net.Uri;
import android.provider.OpenableColumns;
import android.os.Build;
import android.os.Looper;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.os.Bundle;
import android.os.Environment;
import android.util.Base64;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowInsetsAnimation;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.JsPromptResult;
import android.webkit.JsResult;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.Toast;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.text.SimpleDateFormat;
import java.util.concurrent.ConcurrentHashMap;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public class MainActivity extends Activity {
    private static final String VIRTUAL_HOST = "appassets.local";
    private static final int FILE_CHOOSER_REQ = 1001;
    // 原生选图/选文件：不依赖 WebView 的 onShowFileChooser（部分机型的 WebView
    // 在该回调里 startActivityForResult 失败后静默吞掉，页面表现为「点了没反应」）。
    private static final int NATIVE_PICK_REQ = 1002;
    private static final int PICK_MAX_BYTES = 18 * 1024 * 1024;
    private String nativePickKind = "image";
    private WebView webView;
    // 当前页面 URL（在主线程的 onPageFinished/doUpdateVisitedHistory 里维护）。
    // trustedCaller 在 JavaBridge 线程被调：那里不能碰 webView.getUrl()（checkThread 会抛
    // 异常被 catch 吞掉 → 门禁恒 false → 相册/导出/发消息全部静默失败），只能读这里。
    private volatile String lastPageUrl = null;
    private ValueCallback<Uri[]> filePathCallback;
    private final ConcurrentHashMap<Integer, HttpURLConnection> activeStreams = new ConcurrentHashMap<>();
    // 逐帧输入法动画（Android 11+）：把 IME inset 的动画进度喂给页面
    private int lastInsetTop = -1, lastInsetIme = -1, lastInsetNav = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);
        setupImeAnimation();

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowContentAccess(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        // 页面运行在 https 虚拟源上；用户配置的 API 若是 http（本地/中转）则放行混合内容
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);
        // —— 内存/性能：关掉用不到的能力，减少内存与后台占用 ——
        settings.setSaveFormData(false);
        settings.setSavePassword(false);
        settings.setGeolocationEnabled(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setDefaultTextEncodingName("utf-8");
        // 跟随系统「字体大小」：写死 100 等于把这条通道关掉
        settings.setTextZoom(currentTextZoom());
        // 切到后台时释放渲染进程（可见时保持正常优先级，不影响流畅度）
        if (Build.VERSION.SDK_INT >= 26) {
            webView.setRendererPriorityPolicy(2 /* RENDERER_PRIORITY_IMPORTANT */, true);
        }

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("https".equals(uri.getScheme()) && VIRTUAL_HOST.equals(uri.getHost())) {
                    WebResourceResponse resp = serveAsset(uri.getPath());
                    if (resp != null) return resp;
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String scheme = uri.getScheme() == null ? "" : uri.getScheme().toLowerCase();
                // 站内（虚拟 https 源）继续在 WebView 里走
                if ("https".equals(scheme) && VIRTUAL_HOST.equals(uri.getHost())) return false;
                // 其它 http/https 一律交给系统浏览器：既不会把应用整页替换掉，
                // 也不会让第三方页面继承 addJavascriptInterface 暴露的原生桥
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, uri);
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception ignored) {
                    toastShort("没有可以打开这个链接的应用");
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                lastPageUrl = url;
                // 页面刚加载时原生推送的 insets 可能早于页面 JS 就绪（window.__insets 还不存在）
                // 而被丢弃 → 顶部被状态栏盖住、底部被导航栏盖住。页面就绪后重推（带轮询兜底）。
                view.post(() -> scheduleInsetsRetry());
            }
        });
        // 网页里的 <input type=file> 必须由宿主 App 弹系统文件选择器
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             WebChromeClient.FileChooserParams params) {
                if (filePathCallback != null) {
                    filePathCallback.onReceiveValue(null);
                }
                filePathCallback = callback;
                Intent intent = null;
                try {
                    intent = params.createIntent();
                } catch (Throwable ignored) { /* 少数机型 createIntent 会抛异常 */ }
                if (intent == null) {
                    intent = new Intent(Intent.ACTION_GET_CONTENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                }
                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                try {
                    startActivityForResult(intent, FILE_CHOOSER_REQ);
                } catch (Throwable e) {
                    filePathCallback = null;
                    Toast.makeText(MainActivity.this,
                            "打不开文件选择器：" + e.getMessage(), Toast.LENGTH_LONG).show();
                    return false;
                }
                return true;
            }

            // 网页里若还有人调用 alert/confirm/prompt，WebView 默认会静默丢弃
            // （confirm 恒 false、prompt 恒 null，界面看起来「点了没反应」）。
            // 应用内已经全部改成自绘对话框，这里保留原生兜底，保证任何遗漏也能用。
            @Override
            public boolean onJsAlert(WebView view, String url, String message, final JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton("好", (d, w) -> result.confirm())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }

            @Override
            public boolean onJsConfirm(WebView view, String url, String message, final JsResult result) {
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setPositiveButton("确定", (d, w) -> result.confirm())
                        .setNegativeButton("取消", (d, w) -> result.cancel())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }

            @Override
            public boolean onJsPrompt(WebView view, String url, String message, String defaultValue,
                                     final JsPromptResult result) {
                final EditText input = new EditText(MainActivity.this);
                input.setSingleLine(true);
                if (defaultValue != null) {
                    input.setText(defaultValue);
                    input.setSelection(input.getText().length());
                }
                new AlertDialog.Builder(MainActivity.this)
                        .setMessage(message)
                        .setView(input)
                        .setPositiveButton("确定", (d, w) -> result.confirm(input.getText().toString()))
                        .setNegativeButton("取消", (d, w) -> result.cancel())
                        .setOnCancelListener(d -> result.cancel())
                        .show();
                return true;
            }
        });
        // 「导出会话」在网页里用 data: URL + <a download> 触发下载，
        // WebView 默认不处理，这里拦截写入公共下载目录（下载/DSH-Go/）
        webView.setDownloadListener((String url, String userAgent, String contentDisposition,
                                     String mimetype, long contentLength) -> {
            if (url != null && url.startsWith("data:")) {
                saveDataUrl(url);
            } else if (url != null) {
                // 其它 scheme（http/blob）以前会被静默吞掉：交给系统下载器
                try {
                    Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(i);
                } catch (Exception e) {
                    toastShort("没有可以处理这个下载的应用");
                }
            }
        });
        // 和启动窗口背景同色，避免首帧闪白
        int bg = getResources().getColor(R.color.launch_bg, getTheme());
        webView.setBackgroundColor(bg);
        // 原生网络桥：页面里的 API 请求改由 Android 直接发出，绕开 WebView 的 CORS 限制
        webView.addJavascriptInterface(new DshBridge(), "DshNative");
        webView.loadUrl("https://" + VIRTUAL_HOST + "/index.html");
    }

    /* ============ 输入法动画逐帧同步 ============ */

    /**
     * Android 11+：不要再让 adjustResize 一次性改窗口大小（那样输入框是"跳"上去的，
     * 与输入法自身的滑动动画完全不同步）。改为 overlay 布局 + WindowInsetsAnimation：
     * 系统每帧回调 IME 的动画进度，这里把它推给网页，让容器高度逐帧跟随。
     */
    private int imeAnimations;

    private void setupImeAnimation() {
        if (Build.VERSION.SDK_INT < 30) return;
        try {
            getWindow().setDecorFitsSystemWindows(false);
            getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING);

            webView.setOnApplyWindowInsetsListener((View v, WindowInsets insets) -> {
                int top = insets.getInsets(
                        WindowInsets.Type.statusBars() | WindowInsets.Type.displayCutout()).top;
                int ime = insets.getInsets(WindowInsets.Type.ime()).bottom;
                int nav = insets.getInsets(WindowInsets.Type.navigationBars()).bottom;
                // Android dispatches the final layout before the first animation frame.
                if (imeAnimations == 0) pushInsetsJs(top, ime, nav);
                return insets;
            });
            webView.setWindowInsetsAnimationCallback(
                    new WindowInsetsAnimation.Callback(
                            WindowInsetsAnimation.Callback.DISPATCH_MODE_CONTINUE_ON_SUBTREE) {
                        @Override
                        public void onPrepare(WindowInsetsAnimation animation) {
                            if ((animation.getTypeMask() & WindowInsets.Type.ime()) != 0) imeAnimations++;
                        }

                        @Override
                        public void onEnd(WindowInsetsAnimation animation) {
                            if ((animation.getTypeMask() & WindowInsets.Type.ime()) == 0) return;
                            imeAnimations = Math.max(0, imeAnimations - 1);
                            if (imeAnimations == 0) webView.requestApplyInsets();
                        }

                        @Override
                        public WindowInsets onProgress(WindowInsets insets,
                                                       java.util.List<WindowInsetsAnimation> running) {
                            int ime = insets.getInsets(WindowInsets.Type.ime()).bottom;
                            int top = insets.getInsets(WindowInsets.Type.statusBars()
                                    | WindowInsets.Type.displayCutout()).top;
                            pushInsetsJs(top, ime, insets.getInsets(WindowInsets.Type.navigationBars()).bottom);
                            return insets;
                        }
                    });
        } catch (Throwable ignored) {
            // 低版本/异常机型退回 adjustResize 的原有行为
        }
    }

    /** 强制把当前窗口 insets 推给页面（绕过去重），用于页面就绪后 / 从后台返回时补齐。 */
    private void pushInsetsNow() {
        if (Build.VERSION.SDK_INT < 30 || webView == null) return;
        try {
            WindowInsets wi = webView.getRootWindowInsets();
            if (wi == null) return;
            int top = wi.getInsets(WindowInsets.Type.statusBars()
                    | WindowInsets.Type.displayCutout()).top;
            int ime = wi.getInsets(WindowInsets.Type.ime()).bottom;
            int nav = wi.getInsets(WindowInsets.Type.navigationBars()).bottom;
            lastInsetTop = -1;
            lastInsetIme = -1;
            lastInsetNav = -1;
            pushInsetsJs(top, ime, nav);
        } catch (Throwable ignored) {
        }
    }

    /**
     * 冷启动时 rootWindowInsets 可能还没分发（返回 null）或页面 JS 尚未就绪（推送被丢弃）。
     * 用短间隔轮询兜底：100ms x 15 次（约 1.5 秒），页面第一次收到推送就停止。
     */
    private void scheduleInsetsRetry() {
        if (Build.VERSION.SDK_INT < 30) return;
        final android.os.Handler h = new android.os.Handler(android.os.Looper.getMainLooper());
        final int[] attempt = {0};
        final Runnable[] task = new Runnable[1];
        task[0] = () -> {
            if (webView == null || insetsDelivered) return; // 已送达则停止
            pushInsetsNow();
            attempt[0]++;
            if (attempt[0] < 15) h.postDelayed(task[0], 100);
        };
        h.postDelayed(task[0], 100);
    }

    /** 页面是否至少收到过一次 insets 推送。 */
    private volatile boolean insetsDelivered = false;

    private void pushInsetsJs(int topPx, int imePx, int navPx) {
        if (topPx == lastInsetTop && imePx == lastInsetIme && navPx == lastInsetNav) return;
        lastInsetTop = topPx;
        lastInsetIme = imePx;
        lastInsetNav = navPx;
        evalJs("window.__insets&&window.__insets(" + topPx + "," + imePx + "," + navPx + ")");
    }

    /* ============ DshNative：原生网络桥 ============ */

    private static String jsStr(String s) {
        if (s == null) return "null";
        StringBuilder b = new StringBuilder(s.length() + 16);
        b.append('"');
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            switch (c) {
                case '"': b.append("\\\""); break;
                case '\\': b.append("\\\\"); break;
                case '\n': b.append("\\n"); break;
                case '\r': b.append("\\r"); break;
                case '\t': b.append("\\t"); break;
                default:
                    if (c < 0x20) b.append(String.format("\\u%04x", (int) c));
                    else b.append(c);
            }
        }
        b.append('"');
        return b.toString();
    }

    private void evalJs(final String code) {
        runOnUiThread(() -> {
            if (webView == null) return;
            if (code.startsWith("window.__insets&&")) {
                // 页面还没定义 __insets 时，这段表达式的结果是 null —— 那次推送实际被丢弃了，
                // 不能因此认定「已送达」并停止轮询，否则冷启动会少一次 insets
                webView.evaluateJavascript(code, v -> {
                    if (v != null && !"null".equals(v) && !"undefined".equals(v)) insetsDelivered = true;
                });
            } else {
                webView.evaluateJavascript(code, null);
            }
        });
    }

    private String readAll(InputStream in) throws IOException {
        ByteArrayOutputStream buf = new ByteArrayOutputStream();
        byte[] tmp = new byte[8192];
        int n;
        while ((n = in.read(tmp)) != -1) buf.write(tmp, 0, n);
        return buf.toString("UTF-8");
    }

    private static String httpErrorMessage(int code, String body) {
        String detail = body == null ? "" : body.trim();
        if (detail.length() > 300) detail = detail.substring(0, 300);
        if (code == 401 || code == 403) {
            return "认证失败（HTTP " + code + "）" + (detail.isEmpty() ? "：API Key 不正确或没有权限" : "：" + detail);
        }
        if (code == 404) {
            return "接口不存在（HTTP 404）：Base URL 路径不对，通常需要带 /v1";
        }
        if (code == 429) return "请求太频繁或额度不足（HTTP 429）";
        return "请求失败（HTTP " + code + "）" + (detail.isEmpty() ? "" : "：" + detail);
    }

    private boolean looksLikeV1(String url) {
        return url.matches(".*/v\\d+([a-z0-9]*)?($|/.*)");
    }

    /** 跟随系统字体缩放：只允许放大，不缩小（避免布局被撑坏又看不清） */
    private int currentTextZoom() {
        try {
            float scale = getResources().getConfiguration().fontScale;
            int pct = Math.round(scale * 100f);
            return Math.max(100, Math.min(200, pct));
        } catch (Throwable t) {
            return 100;
        }
    }

    private void toastShort(final String msg) {
        runOnUiThread(() -> {
            try {
                Toast.makeText(this, msg, Toast.LENGTH_SHORT).show();
            } catch (Throwable ignored) {}
        });
    }

    /** 只有站内页面才能调原生桥：外链转到系统浏览器后，
     *  万一还有残留上下文，也不允许它写文件/发请求。 */
    private boolean trustedCaller() {
        try {
            // @JavascriptInterface 的方法跑在 WebView 的 JavaBridge 线程上：
            // 那里不能调 webView.getUrl()（checkThread 抛异常被 catch 吞掉 → 门禁恒 false，
            // 相册/导出/发请求全部静默失败），只能读主线程维护好的 lastPageUrl。
            String url = Looper.myLooper() == Looper.getMainLooper() && webView != null
                    ? webView.getUrl()
                    : lastPageUrl;
            if (url == null) return true; // 首屏加载中，放行
            Uri u = Uri.parse(url);
            return "https".equals(u.getScheme()) && VIRTUAL_HOST.equals(u.getHost());
        } catch (Throwable t) {
            return false;
        }
    }

    private class DshBridge {
        /** 应用内主题变化时由网页推过来：把状态栏/导航栏刷成页面底色，
         *  并决定图标是深色还是浅色。这样系统浅色 + 应用深色也不会出现浅色断层。 */
        @JavascriptInterface
        public void setChrome(final boolean dark, final String bgColor) {
            runOnUiThread(() -> {
                try {
                    // The legacy web bundle adds a gray wash to bgColor. Match the Flow surface.
                    int color = dark ? Color.rgb(19, 19, 19) : Color.WHITE;
                    getWindow().setStatusBarColor(color);
                    getWindow().setNavigationBarColor(color);
                    if (Build.VERSION.SDK_INT >= 30) {
                        WindowInsetsController c = getWindow().getInsetsController();
                        if (c != null) {
                            int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                                    | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                            c.setSystemBarsAppearance(dark ? 0 : mask, mask);
                        }
                    } else {
                        View dv = getWindow().getDecorView();
                        int flags = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                        if (Build.VERSION.SDK_INT >= 26) flags |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                        dv.setSystemUiVisibility(dark ? (dv.getSystemUiVisibility() & ~flags)
                                : (dv.getSystemUiVisibility() | flags));
                    }
                } catch (Throwable ignored) { /* 颜色串异常不影响使用 */ }
            });
        }

        /** 直接把文本存到 下载/DSH-Go/。
         *  备份里含图片 base64，走 data: URL 会撑爆长度限制，这里直接落盘。 */
        @JavascriptInterface
        public void saveTextFile(final String name, final String mime, final String content) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                toastShort("当前页面不允许导出文件");
                return;
            }
            new Thread(() -> {
                try {
                    byte[] bytes = content.getBytes("utf-8");
                    final String where = saveToDownloads(name, bytes, mime);
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            where != null ? "已导出到 " + where : "导出失败：无法写入存储",
                            Toast.LENGTH_LONG).show());
                } catch (Exception e) {
                    runOnUiThread(() -> Toast.makeText(MainActivity.this,
                            "导出失败：" + e.getMessage(), Toast.LENGTH_LONG).show());
                }
            }).start();
        }

        /** JS 主动拉取当前 insets（"top,ime,nav" 物理像素；未就绪返回空串）。
         *  冷启动时推送可能全部丢在 JS 就绪之前，页面加载后必须能拉一次兜底。 */
        @JavascriptInterface
        public String getInsets() {
            // 这个方法是 @JavascriptInterface，跑在 WebView 的 JS 线程上：
            // 直接读 View/Window 属于跨线程访问，偶发返回空。这里只返回主线程算好的缓存值。
            if (Build.VERSION.SDK_INT < 30) return "";
            if (lastInsetTop < 0 || lastInsetNav < 0) return "";
            return lastInsetTop + "," + lastInsetIme + "," + lastInsetNav;
        }

        /** 系统分享面板：把会话 Markdown 通过 ACTION_SEND 发给微信/QQ/邮件等。
         *  必须在主线程 startActivity。 */
        @JavascriptInterface
        public void shareText(final String subject, final String text) {
            runOnUiThread(() -> {
                try {
                    Intent it = new Intent(Intent.ACTION_SEND);
                    it.setType("text/plain");
                    it.putExtra(Intent.EXTRA_SUBJECT, subject == null ? "" : subject);
                    it.putExtra(Intent.EXTRA_TEXT, text == null ? "" : text);
                    startActivity(Intent.createChooser(it, "分享到"));
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "分享失败：" + e.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }

        /** 二进制导出（xlsx 等）：data: URL + 偏好文件名，落到 下载/DSH-Go/ */
        @JavascriptInterface
        public void saveDataUrl(final String url, final String preferredName) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                toastShort("当前页面不允许导出文件");
                return;
            }
            MainActivity.this.saveDataUrl(url, preferredName);
        }

        /** 调起系统打印（用户在打印面板选「另存为 PDF」），打印内容 = 当前 WebView 页面 */
        @JavascriptInterface
        public void printPage() {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                toastShort("当前页面不允许打印");
                return;
            }
            runOnUiThread(() -> {
                try {
                    PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                    String job = "DeepSeek-对话";
                    try {
                        String t = webView.getTitle();
                        if (t != null && !t.isEmpty()) job = t;
                    } catch (Throwable ignored) { }
                    PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(job);
                    PrintAttributes attrs = new PrintAttributes.Builder()
                            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                            .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
                            .build();
                    pm.print(job, adapter, attrs);
                } catch (Throwable t) {
                    Toast.makeText(MainActivity.this, "打印不可用：" + t.getMessage(), Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void getModels(final String baseUrl, final String apiKey, final int cb) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                evalJs("window.__http.fail(" + cb + ", " + jsStr("当前页面不允许发起请求") + ")");
                return;
            }
            new Thread(() -> {
                String base = baseUrl == null ? "" : baseUrl.replaceAll("/+$", "");
                String[] candidates = looksLikeV1(base)
                        ? new String[]{ base + "/models" }
                        : new String[]{ base + "/models", base + "/v1/models" };
                String lastErr = "连接失败";
                for (String u : candidates) {
                    HttpURLConnection conn = null;
                    try {
                        conn = (HttpURLConnection) new URL(u).openConnection();
                        conn.setConnectTimeout(15000);
                        conn.setReadTimeout(30000);
                        conn.setRequestMethod("GET");
                        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
                        int code = conn.getResponseCode();
                        if (code / 100 == 2) {
                            String body = readAll(conn.getInputStream());
                            evalJs("window.__models.done(" + cb + ", " + jsStr(body) + ")");
                            return;
                        }
                        String err = readAll(conn.getErrorStream() == null ? conn.getInputStream() : conn.getErrorStream());
                        lastErr = httpErrorMessage(code, err);
                        if (code != 404) break;
                    } catch (Exception e) {
                        lastErr = "无法连接（网络错误）：" + e.getMessage();
                    } finally {
                        if (conn != null) conn.disconnect();
                    }
                }
                evalJs("window.__models.fail(" + cb + ", " + jsStr(lastErr) + ")");
            }).start();
        }

        /**
         * 通用一次性 POST：给「联网搜索」这类需要自定义请求头、返回整包 JSON 的接口用。
         * 走原生线程发请求，绕开页面源的 CORS 限制。
         */
        @JavascriptInterface
        public void httpPost(final String url, final String headersJson, final String body, final int cb) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                evalJs("window.__http.fail(" + cb + ", " + jsStr("当前页面不允许发起请求") + ")");
                return;
            }
            new Thread(() -> {
                HttpURLConnection conn = null;
                try {
                    conn = (HttpURLConnection) new URL(url).openConnection();
                    conn.setConnectTimeout(15000);
                    conn.setReadTimeout(45000);
                    conn.setRequestMethod("POST");
                    conn.setDoOutput(true);
                    conn.setRequestProperty("Content-Type", "application/json");
                    org.json.JSONObject hs = new org.json.JSONObject(
                            headersJson == null || headersJson.isEmpty() ? "{}" : headersJson);
                    for (java.util.Iterator<String> it = hs.keys(); it.hasNext(); ) {
                        String k = it.next();
                        String v = hs.optString(k, "");
                        if (!v.isEmpty()) conn.setRequestProperty(k, v);
                    }
                    byte[] raw = body == null ? new byte[0] : body.getBytes("UTF-8");
                    java.io.OutputStream os = conn.getOutputStream();
                    os.write(raw);
                    os.flush();
                    os.close();
                    int code = conn.getResponseCode();
                    String text = readAll(code / 100 == 2
                            ? conn.getInputStream()
                            : (conn.getErrorStream() == null ? conn.getInputStream() : conn.getErrorStream()));
                    evalJs("window.__http.done(" + cb + ", " + code + ", " + jsStr(text) + ")");
                } catch (Exception e) {
                    evalJs("window.__http.fail(" + cb + ", " + jsStr("无法连接（网络错误）：" + e.getMessage()) + ")");
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }).start();
        }

        @JavascriptInterface
        public void chatStream(final String url, final String apiKey, final String body, final int cb) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                evalJs("window.__stream.fail(" + cb + ", " + jsStr("当前页面不允许发起请求") + ")");
                return;
            }
            new Thread(() -> {
                String target = url;
                boolean delivered = false; // 是否已向页面吐过内容（决定能否安全重试）
                HttpURLConnection conn = null;
                try {
                    for (int attempt = 0; ; attempt++) {
                        try {
                            conn = openPost(target, apiKey, body);
                            int code = conn.getResponseCode();
                            // Base URL 少写 /v1：404 时自动补一次
                            if (code == 404 && !looksLikeV1(target)) {
                                conn.disconnect();
                                target = target.replace("/chat/completions", "/v1/chat/completions");
                                conn = openPost(target, apiKey, body);
                                code = conn.getResponseCode();
                            }
                            if (code / 100 != 2) {
                                String err = readAll(conn.getErrorStream() == null ? conn.getInputStream() : conn.getErrorStream());
                                evalJs("window.__stream.fail(" + cb + ", " + jsStr(httpErrorMessage(code, err)) + ")");
                                return;
                            }
                            activeStreams.put(cb, conn);
                            InputStream in = conn.getInputStream();
                            byte[] buf = new byte[8192];
                            int n;
                            while ((n = in.read(buf)) != -1) {
                                if (!activeStreams.containsKey(cb)) return; // 用户已中止
                                delivered = true;
                                String b64 = Base64.encodeToString(
                                        java.util.Arrays.copyOfRange(buf, 0, n), Base64.NO_WRAP);
                                evalJs("window.__stream.chunk(" + cb + ", \"" + b64 + "\")");
                            }
                            in.close();
                            if (activeStreams.remove(cb) != null) {
                                evalJs("window.__stream.done(" + cb + ")");
                            }
                            return;
                        } catch (IOException e) {
                            // 连接被本地网络栈掐断（Software caused connection abort / Connection reset 等）：
                            // 尚未吐出任何内容时自动重发一次；已吐过内容则不能盲目重发（会重复输出）
                            if (conn != null) { conn.disconnect(); conn = null; }
                            activeStreams.remove(cb);
                            boolean retryable = !delivered && attempt < 1 && isConnAbort(e);
                            if (!retryable) throw e;
                            Thread.sleep(800);
                        }
                    }
                } catch (Exception e) {
                    if (activeStreams.remove(cb) != null) {
                        String msg = delivered
                                ? "连接被中断（已收到部分内容），请点重试：" + e.getMessage()
                                : "无法连接（网络错误）：" + e.getMessage();
                        evalJs("window.__stream.fail(" + cb + ", " + jsStr(msg) + ")");
                    }
                } finally {
                    if (conn != null) conn.disconnect();
                }
            }).start();
        }

        /** 判断是否为可重试的本地连接中断（SocketException 系，含 Software caused connection abort / reset） */
        private boolean isConnAbort(Throwable e) {
            if (e instanceof java.net.SocketException) return true;
            String m = e.getMessage();
            return m != null && (m.contains("connection abort") || m.contains("Connection reset")
                    || m.contains("ECONNRESET") || m.contains("ECONNABORTED"));
        }

        /** 原生相册/文件选择器：kind = "image" | "file"。
         *  图片在原生侧缩到最长边 1600 再转 JPEG 85，回传 base64；
         *  结果经 window.__pick.done([{name,mime,b64}]) 交回页面。 */
        @JavascriptInterface
        public void pickFiles(final String kind) {
            if (!trustedCaller()) {
                // 门禁失败也要让页面知道，不能静默丢弃
                evalJs("window.__pick && window.__pick.fail(" + jsStr("当前页面不允许访问文件") + ")");
                return;
            }
            final String k = "file".equals(kind) ? "file" : "image";
            runOnUiThread(() -> {
                nativePickKind = k;
                try {
                    Intent it = new Intent(Intent.ACTION_GET_CONTENT);
                    it.addCategory(Intent.CATEGORY_OPENABLE);
                    it.setType("image".equals(k) ? "image/*" : "*/*");
                    it.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                    it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    if ("image".equals(k)) {
                        startActivityForResult(it, NATIVE_PICK_REQ);
                    } else {
                        // 添加文件：直接点名打开系统自带「文件管理」（任意类型、可多选）。
                        // MIUI/HyperOS 会把隐式 GET_CONTENT 改道到自己的 ResolverActivity，
                        // 所以这里用显式组件启动，绕开这层；其他品牌按包名兜底，最后退回系统选择器。
                        boolean launched = false;
                        String[][] comps = {
                                { "com.android.fileexplorer", "com.android.fileexplorer.activity.FileActivity" },
                                { "com.huawei.hidisk", "com.huawei.hidisk.filepicker.FilePickerActivity" },
                                { "com.coloros.filemanager", "com.coloros.filemanager.fileselector.FileSelectorActivity" },
                        };
                        for (String[] c : comps) {
                            try {
                                Intent direct = new Intent(it);
                                direct.setComponent(new ComponentName(c[0], c[1]));
                                startActivityForResult(direct, NATIVE_PICK_REQ);
                                launched = true;
                                break;
                            } catch (Throwable ignored) { }
                        }
                        if (!launched) {
                            String[] fms = { "com.oneplus.filemanager", "com.sec.android.app.myfiles" };
                            for (String fm : fms) {
                                try {
                                    Intent direct = new Intent(it);
                                    direct.setPackage(fm);
                                    startActivityForResult(direct, NATIVE_PICK_REQ);
                                    launched = true;
                                    break;
                                } catch (Throwable ignored) { }
                            }
                        }
                        if (!launched) startActivityForResult(it, NATIVE_PICK_REQ);
                    }
                } catch (Throwable e) {
                    evalJs("window.__pick && window.__pick.fail(" + jsStr("打不开选择器：" + e.getMessage()) + ")");
                }
            });
        }

        @JavascriptInterface
        public void abortChat(final int cb) {
            HttpURLConnection c = activeStreams.remove(cb);
            if (c != null) c.disconnect();
        }
    }

    /** ContentResolver 里的真实文件名 */
    private String pickDisplayName(Uri uri) {
        String name = null;
        Cursor c = null;
        try {
            c = getContentResolver().query(uri, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null);
            if (c != null && c.moveToFirst()) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (idx >= 0) name = c.getString(idx);
            }
        } catch (Throwable ignored) {
        } finally {
            if (c != null) c.close();
        }
        if (name == null || name.trim().isEmpty()) {
            String last = uri.getLastPathSegment();
            name = last == null ? "附件" : last.replaceAll(".*/", "");
        }
        return name;
    }

    /** 图片：读字节 → 按需 inSampleSize → 最长边 1600 → JPEG 85 → base64 */
    private String readImageBase64(Uri uri) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] tmp = new byte[8192];
            int n;
            long total = 0;
            while ((n = in.read(tmp)) != -1) {
                total += n;
                if (total > 40L * 1024 * 1024) return null; // HEIC/超大原图直接放弃
                buf.write(tmp, 0, n);
            }
            byte[] raw = buf.toByteArray();
            BitmapFactory.Options bounds = new BitmapFactory.Options();
            bounds.inJustDecodeBounds = true;
            BitmapFactory.decodeByteArray(raw, 0, raw.length, bounds);
            if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null;
            int max = 1600;
            int sample = 1;
            while (Math.max(bounds.outWidth, bounds.outHeight) / (sample * 2) >= max) sample *= 2;
            BitmapFactory.Options dec = new BitmapFactory.Options();
            dec.inSampleSize = sample;
            Bitmap bm = BitmapFactory.decodeByteArray(raw, 0, raw.length, dec);
            if (bm == null) return null;
            int w = bm.getWidth(), h = bm.getHeight();
            float sc = Math.min(1f, (float) max / Math.max(w, h));
            if (sc < 1f) {
                Bitmap scaled = Bitmap.createScaledBitmap(bm,
                        Math.max(1, Math.round(w * sc)), Math.max(1, Math.round(h * sc)), true);
                if (scaled != bm) bm.recycle();
                bm = scaled;
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            bm.compress(Bitmap.CompressFormat.JPEG, 85, out);
            bm.recycle();
            return Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP);
        } catch (Throwable t) {
            return null;
        }
    }

    /** 普通文件：原样读取（超过上限返回 null，页面上会提示太大） */
    private String readRawBase64(Uri uri) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) return null;
            ByteArrayOutputStream buf = new ByteArrayOutputStream();
            byte[] tmp = new byte[8192];
            int n;
            long total = 0;
            while ((n = in.read(tmp)) != -1) {
                total += n;
                if (total > PICK_MAX_BYTES) return null;
                buf.write(tmp, 0, n);
            }
            return Base64.encodeToString(buf.toByteArray(), Base64.NO_WRAP);
        } catch (Throwable t) {
            return null;
        }
    }

    private HttpURLConnection openPost(String url, String apiKey, String body) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(url).openConnection();
        conn.setConnectTimeout(15000);
        // 流式请求不设读超时：长思考/排队时服务端可能长时间不吐字节，
        // 设成有限值会把它当成卡死掐断。真正卡死由用户点「停止」中止。
        conn.setReadTimeout(0);
        conn.setRequestMethod("POST");
        conn.setDoOutput(true);
        conn.setRequestProperty("Content-Type", "application/json");
        conn.setRequestProperty("Authorization", "Bearer " + apiKey);
        OutputStream os = conn.getOutputStream();
        os.write(body.getBytes("UTF-8"));
        os.close();
        return conn;
    }

    /** 把 /path 映射到 assets/public/path 并构造响应 */
    private WebResourceResponse serveAsset(String rawPath) {
        String path = rawPath == null ? "/" : rawPath;
        if (path.isEmpty() || "/".equals(path)) path = "/index.html";
        if (path.endsWith("/")) path = path + "index.html";
        try {
            InputStream in = getAssets().open("public" + path);
            boolean text = path.endsWith(".html") || path.endsWith(".js")
                    || path.endsWith(".css") || path.endsWith(".svg") || path.endsWith(".json");
            WebResourceResponse resp = new WebResourceResponse(
                    guessMime(path), text ? "utf-8" : null, in);
            Map<String, String> headers = new HashMap<>();
            headers.put("Access-Control-Allow-Origin", "*");
            resp.setResponseHeaders(headers);
            resp.setStatusCodeAndReasonPhrase(200, "OK");
            return resp;
        } catch (IOException e) {
            return null;
        }
    }

    /** 解析 data:[mimetype][;base64],… 下载并保存到公共下载目录（按 mimetype 命名） */
    private void saveDataUrl(final String url) { saveDataUrl(url, null); }

    /** 带偏好文件名的版本：xlsx/pdf 等二进制导出用（否则统一按时间戳命名） */
    private void saveDataUrl(final String url, final String preferredName) {
        // 解码 + 写盘都在后台：几 MB 的图片在主线程 base64 解码会直接卡几百毫秒
        new Thread(() -> {
            final String msg;
            try {
                int comma = url.indexOf(',');
                if (comma < 0) return;
                String meta = url.substring(0, comma);
                boolean base64 = meta.contains(";base64");
                // data:text/markdown;charset=utf-8,… → mimetype = text/markdown
                String mime = "application/json";
                int semi = meta.indexOf(';');
                if (meta.startsWith("data:") && semi > 5) {
                    mime = meta.substring(5, semi).trim();
                }
                String payload = url.substring(comma + 1);
                byte[] bytes = base64
                        ? Base64.decode(payload, Base64.DEFAULT)
                        : java.net.URLDecoder.decode(payload, "utf-8").getBytes("utf-8");
                String ext = mimeExt(mime);
                String stamp = new SimpleDateFormat("yyyyMMdd-HHmm", Locale.US).format(new Date());
                String name = "DeepSeekChat-" + stamp + ext;
                if (preferredName != null && !preferredName.trim().isEmpty()) {
                    // 只取文件名部分，去掉路径与危险字符
                    String base = preferredName.replaceAll("[\\/:*?\"<>|\n\r]+", "_").trim();
                    if (!base.isEmpty()) name = base;
                }
                String where = saveToDownloads(name, bytes, mime);
                msg = where != null ? "已导出到 " + where : "导出失败：无法写入存储";
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(this, "导出失败：" + e.getMessage(), Toast.LENGTH_LONG).show());
                return;
            }
            runOnUiThread(() -> Toast.makeText(this, msg, Toast.LENGTH_LONG).show());
        }).start();
    }

    /** mimetype → 文件扩展名（只覆盖本应用会导出的几种） */
    private static String mimeExt(String mime) {
        switch (mime) {
            case "text/markdown": case "text/x-markdown": return ".md";
            case "text/plain": return ".txt";
            case "application/json": return ".json";
            case "application/pdf": return ".pdf";
            case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": return ".xlsx";
            default: return ".bin";
        }
    }

    /** 优先写入公共下载目录 Download/DSH-Go/（Android 10+ 走 MediaStore，需反射——android-23 编译 jar 没有该类） */
    private String saveToDownloads(String name, byte[] bytes, String mime) {
        // Android 10+：MediaStore.Downloads（反射调用）
        if (Build.VERSION.SDK_INT >= 29) {
            try {
                Class<?> downloads = Class.forName("android.provider.MediaStore$Downloads");
                Uri collection = (Uri) downloads.getMethod("getContentUri", String.class)
                        .invoke(null, Environment.DIRECTORY_DOWNLOADS);
                ContentValues cv = new ContentValues();
                cv.put("_display_name", name);
                cv.put("mime_type", mime);
                cv.put("relative_path", Environment.DIRECTORY_DOWNLOADS + "/DSH-Go");
                Uri item = getContentResolver().insert(collection, cv);
                if (item != null) {
                    OutputStream os = getContentResolver().openOutputStream(item);
                    os.write(bytes);
                    os.close();
                    return "下载/DSH-Go/" + name;
                }
            } catch (Exception ignored) {
                // 落到下面的应用私有目录兜底
            }
        }
        // 兜底：应用外部私有下载目录（无需存储权限，但用户在文件管理器路径较深）
        try {
            File dir = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), "DSH-Go");
            if (!dir.exists()) dir.mkdirs();
            File out = new File(dir, name);
            FileOutputStream fos = new FileOutputStream(out);
            fos.write(bytes);
            fos.close();
            return "Android/data/com.dsh.deepseekchat/files/Download/DSH-Go/" + name;
        } catch (IOException e) {
            return null;
        }
    }

    private static String guessMime(String path) {
        if (path.endsWith(".html")) return "text/html";
        if (path.endsWith(".js") || path.endsWith(".mjs")) return "text/javascript";
        if (path.endsWith(".css")) return "text/css";
        if (path.endsWith(".json")) return "application/json";
        if (path.endsWith(".svg")) return "image/svg+xml";
        if (path.endsWith(".png")) return "image/png";
        if (path.endsWith(".jpg") || path.endsWith(".jpeg")) return "image/jpeg";
        if (path.endsWith(".webp")) return "image/webp";
        if (path.endsWith(".gif")) return "image/gif";
        if (path.endsWith(".ico")) return "image/x-icon";
        if (path.endsWith(".wasm")) return "application/wasm";
        if (path.endsWith(".woff")) return "font/woff";
        if (path.endsWith(".woff2")) return "font/woff2";
        if (path.endsWith(".ttf")) return "font/ttf";
        if (path.endsWith(".otf")) return "font/otf";
        return "application/octet-stream";
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        if (requestCode == FILE_CHOOSER_REQ) {
            if (filePathCallback != null) {
                filePathCallback.onReceiveValue(
                        WebChromeClient.FileChooserParams.parseResult(resultCode, data));
                filePathCallback = null;
            }
            return;
        }
        if (requestCode == NATIVE_PICK_REQ) {
            final ArrayList<Uri> uris = new ArrayList<>();
            if (data != null) {
                ClipData clip = data.getClipData();
                if (clip != null) {
                    for (int i = 0; i < clip.getItemCount(); i++) {
                        Uri u = clip.getItemAt(i).getUri();
                        if (u != null) uris.add(u);
                    }
                }
                if (uris.isEmpty() && data.getData() != null) uris.add(data.getData());
            }
            final String kind = nativePickKind;
            new Thread(() -> {
                // 分块回传：一个 evaluateJavascript 调用里塞全部文件的 base64，
                // 文件一多就超过 WebView 单次脚本体积上限、整包被丢弃（多选就上传不了）。
                // 改为每个文件切成 512KB 的 base64 块逐块送（__pick.chunk），最后 end() 拼回。
                final int CH = 512 * 1024;
                final int LIMIT = 6;          // 与页面端「一条消息最多 6 个附件」一致
                int count = 0, skipped = 0;
                for (Uri u : uris) {
                    if (count >= LIMIT) { skipped++; continue; }   // 不传多余文件，避免内存爆掉
                    try {
                        String name = pickDisplayName(u);
                        String mime = getContentResolver().getType(u);
                        if (mime == null || mime.isEmpty()) {
                            mime = "image".equals(kind) ? "image/jpeg" : "application/octet-stream";
                        }
                        String b64 = "image".equals(kind) ? readImageBase64(u) : readRawBase64(u);
                        if (b64 == null) continue;
                        int idx = count++;
                        for (int off = 0, seq = 0; off < b64.length(); off += CH, seq++) {
                            String part = b64.substring(off, Math.min(b64.length(), off + CH));
                            evalJs("window.__pick && window.__pick.chunk(" + idx + "," + jsStr(name)
                                    + "," + jsStr(mime) + "," + seq + ",\"" + part + "\")");
                        }
                    } catch (Throwable ignored) { /* 单个文件失败不影响其余 */ }
                }
                if (count == 0 && !uris.isEmpty()) {
                    evalJs("window.__pick && window.__pick.fail(" + jsStr("读取失败：文件太大或格式不支持") + ")");
                    return;
                }
                evalJs("window.__pick && window.__pick.end(" + skipped + ")");
            }).start();
            return;
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (webView != null) webView.onPause();
    }

    @Override
    public void onConfigurationChanged(android.content.res.Configuration cfg) {
        super.onConfigurationChanged(cfg);
        // configChanges 里带了 fontScale：系统字号变化不会重建 Activity，
        // 必须在这里手动把 textZoom 跟上，否则改字号对正文毫无影响
        if (webView != null) {
            try {
                webView.getSettings().setTextZoom(currentTextZoom());
            } catch (Throwable ignored) {}
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume();
        // 从后台/解锁返回时重推一次，防止布局停在旧 insets 上
        if (webView != null) webView.post(() -> scheduleInsetsRetry());
    }

    @Override
    protected void onDestroy() {
        // 先断开所有在跑的原生 HTTP 流：否则后台线程会继续跑到读超时，
        // 再往一个已销毁的 WebView 里 evalJs
        try {
            for (Integer key : new ArrayList<>(activeStreams.keySet())) {
                Object conn = activeStreams.remove(key);
                try { ((java.net.HttpURLConnection) conn).disconnect(); } catch (Throwable ignored) {}
            }
        } catch (Throwable ignored) {}
        filePathCallback = null;
        if (webView != null) {
            try {
                android.view.ViewGroup parent = (android.view.ViewGroup) webView.getParent();
                if (parent != null) parent.removeView(webView);
            } catch (Throwable ignored) {}
            webView.stopLoading();
            webView.loadUrl("about:blank");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }

    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (webView == null) { super.onBackPressed(); return; }
        final boolean[] handled = {false};
        final Runnable fallback = () -> {
            if (handled[0]) return;
            handled[0] = true;
            runOnUiThread(() -> {
                if (webView == null) { MainActivity.super.onBackPressed(); return; }
                if (webView.canGoBack()) webView.goBack();
                else MainActivity.super.onBackPressed();
            });
        };
        // JS 求值是异步的：页面没加载好或 JS 抛错时回调永远不来，
        // 那样返回键会彻底失灵（连退出应用都做不到）——150ms 兜底
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(fallback, 150);
        try {
            webView.evaluateJavascript(
                "(window.__androidBack ? window.__androidBack() : '0')",
                value -> {
                    if (handled[0]) return;
                    if ("\"1\"".equals(value)) { handled[0] = true; return; } // 页面内已处理
                    handled[0] = true;
                    runOnUiThread(() -> {
                        if (webView == null) { MainActivity.super.onBackPressed(); return; }
                        if (webView.canGoBack()) webView.goBack();
                        else MainActivity.super.onBackPressed();
                    });
                });
        } catch (Throwable t) {
            fallback.run();
        }
    }
}
