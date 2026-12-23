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

    /** Durante una llamada (o mientras suena) no se muestra, para no tapar la pantalla de llamada. */
    fun enLlamada(ctx: Context): Boolean {
        val am = ctx.getSystemService(android.media.AudioManager::class.java) ?: return false
        return am.mode == android.media.AudioManager.MODE_IN_CALL || am.mode == android.media.AudioManager.MODE_IN_COMMUNICATION ||
            am.mode == android.media.AudioManager.MODE_RINGTONE
    }

    /** Al apagar la pantalla con música sonando, la pantalla del relicario se prepara de una vez,
     *  así al volver a encender ya está lista (sin ver primero la pantalla de bloqueo normal). */
    fun alApagar(ctx: Context) {
        if (!activo(ctx) || BloqueoActivity.abierta || enLlamada(ctx)) return
        val c = Musica.ctrl() ?: return
        if (c.playbackState?.state != PlaybackState.STATE_PLAYING || c.metadata == null) return
        if (!Settings.canDrawOverlays(ctx)) return
        try {
            ctx.startActivity(Intent(ctx, BloqueoActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION))
        } catch (_: Exception) {}
    }

    fun alEncender(ctx: Context) {
        if (!activo(ctx) || BloqueoActivity.abierta || enLlamada(ctx)) return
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
        WindowCompat.getInsetsController(window, web).apply {
            hide(WindowInsetsCompat.Type.navigationBars())
            systemBarsBehavior = androidx.core.view.WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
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

    /** Si la pantalla se enciende y el celular no está bloqueado (por ejemplo, se volvió a encender
     *  antes de que se bloquee), no hace falta mostrar el relicario. */
    private fun revisar() {
        val pm = getSystemService(android.os.PowerManager::class.java)
        val km = getSystemService(KeyguardManager::class.java)
        if (pm != null && pm.isInteractive && km != null && !km.isKeyguardLocked) finish()
    }

    private val vigia = object : Runnable {
        override fun run() {
            if (isFinishing) return
            revisar()
            if (Bloqueo.enLlamada(this@BloqueoActivity)) { finish(); return }
            web.postDelayed(this, 300)
        }
    }

    override fun onPause() {
        web.removeCallbacks(vigia)
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        web.removeCallbacks(vigia)
        web.postDelayed(vigia, 350)
        WindowCompat.getInsetsController(window, web).hide(WindowInsetsCompat.Type.navigationBars())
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
        @JavascriptInterface fun abrirNotif(key: String) = runOnUiThread {
            val km = getSystemService(KeyguardManager::class.java)
            val ir = { MusicaListener.abrir(key); finish() }
            if (km != null && km.isKeyguardLocked) {
                km.requestDismissKeyguard(this@BloqueoActivity, object : KeyguardManager.KeyguardDismissCallback() {
                    override fun onDismissSucceeded() { ir() }
                })
            } else ir()
        }
        @JavascriptInterface fun desbloquear(abrirApp: Boolean) = runOnUiThread {
            val km = getSystemService(KeyguardManager::class.java)
            val listo = {
                if (abrirApp) startActivity(Intent(this@BloqueoActivity, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                finish()
            }
            if (km != null && km.isKeyguardLocked) {
                km.requestDismissKeyguard(this@BloqueoActivity, object : KeyguardManager.KeyguardDismissCallback() {
                    override fun onDismissSucceeded() { listo() }
                    override fun onDismissCancelled() { web.evaluateJavascript("window.bloq&&bloq.volver&&bloq.volver()", null) }
                    override fun onDismissError() { web.evaluateJavascript("window.bloq&&bloq.volver&&bloq.volver()", null) }
                })
            } else listo()
        }
    }
}
