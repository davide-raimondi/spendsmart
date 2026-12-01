package com.example.spendsmart

import android.Manifest
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat

class MainActivity : ComponentActivity() {
    private lateinit var rootContainer: FrameLayout
    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var pendingExportContent: String? = null
    private var pendingReminderAction: (() -> Unit)? = null

    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
            val action = pendingReminderAction
            pendingReminderAction = null
            if (granted) {
                action?.invoke()
            } else {
                notifyJsReminderStatus(false, ReminderScheduler.getHour(this), ReminderScheduler.getMinute(this), true)
            }
        }

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val uris = if (result.resultCode == Activity.RESULT_OK) {
                val data = result.data
                val uri = data?.data
                if (uri != null) arrayOf(uri) else null
            } else {
                null
            }
            filePathCallback?.onReceiveValue(uris)
            filePathCallback = null
        }

    private val createDocumentLauncher =
        registerForActivityResult(ActivityResultContracts.CreateDocument("*/*")) { uri ->
            val content = pendingExportContent
            pendingExportContent = null
            if (uri != null && content != null) {
                try {
                    contentResolver.openOutputStream(uri)?.use { out ->
                        out.write(content.toByteArray(Charsets.UTF_8))
                    }
                    webView.post {
                        webView.evaluateJavascript(
                            "window.onAndroidExportResult && window.onAndroidExportResult(true);",
                            null
                        )
                    }
                } catch (_: Exception) {
                    webView.post {
                        webView.evaluateJavascript(
                            "window.onAndroidExportResult && window.onAndroidExportResult(false);",
                            null
                        )
                    }
                }
            }
        }

    private fun applySystemTheme(isDark: Boolean) {
        val bgColor = Color.parseColor(if (isDark) "#0f172a" else "#f3f7fc")
        @Suppress("DEPRECATION")
        window.statusBarColor = bgColor
        @Suppress("DEPRECATION")
        window.navigationBarColor = bgColor
        val insetsController = WindowInsetsControllerCompat(window, window.decorView)
        insetsController.isAppearanceLightStatusBars = !isDark
        insetsController.isAppearanceLightNavigationBars = !isDark
        if (::rootContainer.isInitialized) {
            rootContainer.setBackgroundColor(bgColor)
        }
        if (::webView.isInitialized) {
            webView.setBackgroundColor(bgColor)
        }
    }

    private fun withNotificationPermission(action: () -> Unit) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                this,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                pendingReminderAction = action
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                return
            }
        }
        action()
    }

    private fun notifyJsReminderStatus(enabled: Boolean, hour: Int, minute: Int, denied: Boolean = false) {
        webView.post {
            webView.evaluateJavascript(
                "window.onAndroidReminderStatus && window.onAndroidReminderStatus($enabled, $hour, $minute, $denied);",
                null
            )
        }
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun saveFile(filename: String, content: String) {
            runOnUiThread {
                pendingExportContent = content
                createDocumentLauncher.launch(filename)
            }
        }

        @JavascriptInterface
        fun setTheme(isDark: Boolean) {
            getSharedPreferences("spendsmart_prefs", Context.MODE_PRIVATE)
                .edit()
                .putBoolean("theme_dark", isDark)
                .apply()
            runOnUiThread {
                applySystemTheme(isDark)
            }
        }

        @JavascriptInterface
        fun syncExpenses(expensesJson: String, paymentsJson: String) {
            ReminderScheduler.syncData(applicationContext, expensesJson, paymentsJson)
        }

        @JavascriptInterface
        fun getReminderSettings(): String {
            val enabled = ReminderScheduler.isEnabled(applicationContext)
            val hour = ReminderScheduler.getHour(applicationContext)
            val minute = ReminderScheduler.getMinute(applicationContext)
            return """{"enabled":$enabled,"hour":$hour,"minute":$minute}"""
        }

        @JavascriptInterface
        fun setReminders(enabled: Boolean, hour: Int, minute: Int) {
            runOnUiThread {
                if (!enabled) {
                    ReminderScheduler.saveAndApply(applicationContext, false, hour, minute)
                    notifyJsReminderStatus(false, hour, minute)
                } else {
                    withNotificationPermission {
                        ReminderScheduler.saveAndApply(applicationContext, true, hour, minute)
                        notifyJsReminderStatus(true, hour, minute)
                    }
                }
            }
        }

        @JavascriptInterface
        fun sendTestNotification() {
            runOnUiThread {
                withNotificationPermission {
                    val sent = ReminderScheduler.checkAndNotify(applicationContext, isTest = true)
                    webView.post {
                        webView.evaluateJavascript(
                            "window.onAndroidTestNotification && window.onAndroidTestNotification($sent);",
                            null
                        )
                    }
                }
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        WindowCompat.setDecorFitsSystemWindows(window, false)
        val savedDark = getSharedPreferences("spendsmart_prefs", Context.MODE_PRIVATE)
            .getBoolean("theme_dark", false)

        ReminderScheduler.ensureChannel(this)

        webView = WebView(this).apply {
            webViewClient = WebViewClient()
            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    filePathCallback: ValueCallback<Array<Uri>>?,
                    fileChooserParams: FileChooserParams?
                ): Boolean {
                    this@MainActivity.filePathCallback?.onReceiveValue(null)
                    this@MainActivity.filePathCallback = filePathCallback
                    val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                        addCategory(Intent.CATEGORY_OPENABLE)
                        type = "*/*"
                        putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/json", "text/plain"))
                    }
                    return try {
                        fileChooserLauncher.launch(intent)
                        true
                    } catch (_: Exception) {
                        this@MainActivity.filePathCallback = null
                        false
                    }
                }
            }
            addJavascriptInterface(AndroidBridge(), "AndroidBridge")
        }

        rootContainer = FrameLayout(this).apply {
            addView(
                webView,
                FrameLayout.LayoutParams(
                    FrameLayout.LayoutParams.MATCH_PARENT,
                    FrameLayout.LayoutParams.MATCH_PARENT
                )
            )
        }

        applySystemTheme(savedDark)

        val settings: WebSettings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.allowFileAccess = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false

        ViewCompat.setOnApplyWindowInsetsListener(rootContainer) { view, windowInsets ->
            val insets = windowInsets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            // Keep safe breathing room below status bar & front camera cutout
            val extraTopPx = (8 * resources.displayMetrics.density).toInt()
            view.setPadding(insets.left, insets.top + extraTopPx, insets.right, insets.bottom)
            windowInsets
        }

        setContentView(rootContainer)
        ViewCompat.requestApplyInsets(rootContainer)
        webView.loadUrl("file:///android_asset/index.html")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ return window.handleAndroidBack ? window.handleAndroidBack() : false; })()"
                ) { result ->
                    if (result == "true") {
                        return@evaluateJavascript
                    }
                    if (webView.canGoBack()) {
                        webView.goBack()
                    } else {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                }
            }
        })
    }
}
