package com.johan.mirelicario

import android.annotation.SuppressLint
import android.app.KeyguardManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.graphics.Color
import android.media.session.PlaybackState
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader

/** Decide si mostrar el relicario animado sobre la pantalla de bloqueo al encender la pantalla. */
object Bloqueo {
    fun activo(ctx: Context) = Reproductor.prefs(ctx).getBoolean("modoBloqueo", true)

    fun alEncender(ctx: Context) {
        if (!activo(ctx) || BloqueoActivity.abierta) return
        val km = ctx.getSystemService(KeyguardManager::class.java) ?: return
        if (!km.isKeyguardLocked) return
        val c = Musica.ctrl() ?: return
        if (c.playbackState?.state != PlaybackState.STATE_PLAYING || c.metadata == null) return
        if (!Settings.canDrawOverlays(ctx)) return
        try {
            ctx.startActivity(Intent(ctx, BloqueoActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION))
        } catch (_: Exception) {}
    }
}

class BloqueoActivity : ComponentActivity() {
    companion object { @Volatile var abierta = false }
    private lateinit var web: WebView
    private var listo = false
    private var arriba = 30f
    private var abajo = 16f
    private val oyente: () -> Unit = { runOnUiThread { enviar() } }
    private val desbloqueo = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) { finish() }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        abierta = true
        if (Build.VERSION.SDK_INT >= 27) setShowWhenLocked(true)
        else @Suppress("DEPRECATION") window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        @Suppress("DEPRECATION") window.statusBarColor = Color.TRANSPARENT
        @Suppress("DEPRECATION") window.navigationBarColor = Color.TRANSPARENT
        val cargador = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        web = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            setBackgroundColor(0xFF140A18.toInt())
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            addJavascriptInterface(Puente(), "Android")
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? =
                    cargador.shouldInterceptRequest(req.url)
                override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest) = true
                override fun onPageFinished(view: WebView, url: String) { listo = true; enviar() }
            }
        }
        setContentView(web)
        ViewCompat.setOnApplyWindowInsetsListener(web) { _, ins ->
            val b = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val d = resources.displayMetrics.density
            arriba = b.top / d; abajo = b.bottom / d
            ins
        }
        web.loadUrl("https://appassets.androidplatform.net/assets/web/bloqueo.html")
        ContextCompat.registerReceiver(this, desbloqueo, IntentFilter(Intent.ACTION_USER_PRESENT), ContextCompat.RECEIVER_NOT_EXPORTED)
        Musica.oyentes.add(oyente)
    }

    override fun onDestroy() {
        abierta = false
        Musica.oyentes.remove(oyente)
        try { unregisterReceiver(desbloqueo) } catch (_: Exception) {}
        web.destroy()
        super.onDestroy()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() { finish() }

    private fun enviar() {
        if (!listo) return
        if (Musica.ctrl() == null) { finish(); return }
        web.evaluateJavascript("window.bloq&&bloq.actualizar(${Musica.estado()})", null)
    }

    inner class Puente {
        @JavascriptInterface fun estado(): String = Musica.estado()
        @JavascriptInterface fun playPausa() = Musica.playPausa()
        @JavascriptInterface fun siguiente() = Musica.siguiente()
        @JavascriptInterface fun anterior() = Musica.anterior()
        @JavascriptInterface fun escenaActual(): String = Reproductor.escenaActual()
        @JavascriptInterface fun notifs(): String = MusicaListener.resumen()
        @JavascriptInterface fun margenes(): String = "${arriba.toInt()},${abajo.toInt()}"
        @JavascriptInterface fun cerrar() = runOnUiThread { finish(); @Suppress("DEPRECATION") overridePendingTransition(0, android.R.anim.fade_out) }
        @JavascriptInterface fun desbloquear() = runOnUiThread {
            val km = getSystemService(KeyguardManager::class.java)
            val abrirApp = {
                startActivity(Intent(this@BloqueoActivity, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                finish()
            }
            if (km != null && km.isKeyguardLocked) {
                km.requestDismissKeyguard(this@BloqueoActivity, object : KeyguardManager.KeyguardDismissCallback() {
                    override fun onDismissSucceeded() { abrirApp() }
                })
            } else abrirApp()
        }
    }
}
