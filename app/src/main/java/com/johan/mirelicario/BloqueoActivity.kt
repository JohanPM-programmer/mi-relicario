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
    private fun haySonando(): Boolean = Musica.calcular()?.sonando == true

    fun alApagar(ctx: Context) {
        if (!activo(ctx) || enLlamada(ctx)) return
        if (!haySonando()) return
        if (!Settings.canDrawOverlays(ctx)) return
        try {
            ctx.startActivity(Intent(ctx, BloqueoActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION))
        } catch (_: Exception) {}
    }

    fun alEncender(ctx: Context) {
        if (!activo(ctx) || enLlamada(ctx)) return
        if (BloqueoActivity.visible) return
        val km = ctx.getSystemService(KeyguardManager::class.java) ?: return
        if (!km.isKeyguardLocked) return
        if (!haySonando()) return
        if (!Settings.canDrawOverlays(ctx)) return
        try {
            ctx.startActivity(Intent(ctx, BloqueoActivity::class.java)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION))
        } catch (_: Exception) {}
    }
}

class BloqueoActivity : ComponentActivity() {
    companion object { @Volatile var abierta = false; @Volatile var visible = false }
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
        window.setBackgroundDrawable(android.graphics.drawable.ColorDrawable(0xFF140A18.toInt()))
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
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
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
        onBackPressedDispatcher.addCallback(this, object : androidx.activity.OnBackPressedCallback(true) {
            override fun handleOnBackPressed() { finish() }
        })
    }

    /** Si la pantalla se enciende y el celular no está bloqueado (por ejemplo, se volvió a encender
     *  antes de que se bloquee), no hace falta mostrar el relicario. */
    private fun revisar() {
        val pm = getSystemService(android.os.PowerManager::class.java)
        val km = getSystemService(KeyguardManager::class.java)
        if (pm != null && pm.isInteractive && km != null && !km.isKeyguardLocked) desbloqueado()
    }

    private val vigia = object : Runnable {
        override fun run() {
            if (isFinishing) return
            revisar()
            if (Bloqueo.enLlamada(this@BloqueoActivity)) { finish(); return }
            web.postDelayed(this, 300)
        }
    }

    override fun onStart() { super.onStart(); visible = true }
    override fun onStop() { visible = false; super.onStop() }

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
        try { getSystemService(android.hardware.camera2.CameraManager::class.java)?.unregisterTorchCallback(luzCb) } catch (_: Exception) {}
        Musica.oyentes.remove(oyente)
        try { unregisterReceiver(desbloqueo) } catch (_: Exception) {}
        web.destroy()
        super.onDestroy()
    }


    private fun enviar() {
        if (!listo) return
        if (Musica.ctrl() == null) { finish(); return }
        web.evaluateJavascript("window.bloq&&bloq.actualizar(${Musica.estado()})", null)
    }

    /* linterna */
    /** Lo que hay que hacer apenas se desbloquee (abrir una notificación o la app). */
    private var alDesbloquear: (() -> Unit)? = null
    private fun desbloqueado() {
        val a = alDesbloquear
        alDesbloquear = null
        if (a != null) a() else finish()
    }

    private var luz = false
    private var camLuz: String? = null
    private val luzCb = object : android.hardware.camera2.CameraManager.TorchCallback() {
        override fun onTorchModeChanged(id: String, on: Boolean) { if (id == camLuz) luz = on }
    }

    private fun idLinterna(): String? {
        camLuz?.let { return it }
        val cm = getSystemService(android.hardware.camera2.CameraManager::class.java) ?: return null
        return try {
            cm.cameraIdList.firstOrNull { cm.getCameraCharacteristics(it).get(android.hardware.camera2.CameraCharacteristics.FLASH_INFO_AVAILABLE) == true }
                .also { camLuz = it; cm.registerTorchCallback(luzCb, null) }
        } catch (_: Exception) { null }
    }

    private fun pedirDesbloqueo(accion: () -> Unit) {
        val km = getSystemService(KeyguardManager::class.java)
        alDesbloquear = accion
        if (km == null || !km.isKeyguardLocked) { desbloqueado(); return }
        km.requestDismissKeyguard(this, object : KeyguardManager.KeyguardDismissCallback() {
            override fun onDismissSucceeded() { desbloqueado() }
            override fun onDismissCancelled() { alDesbloquear = null; web.evaluateJavascript("window.bloq&&bloq.volver&&bloq.volver()", null) }
            override fun onDismissError() { alDesbloquear = null; web.evaluateJavascript("window.bloq&&bloq.volver&&bloq.volver()", null) }
        })
    }

    inner class Puente {
        @JavascriptInterface fun borrarNotif(key: String) = MusicaListener.borrar(key)
        @JavascriptInterface fun borrarTodas() = MusicaListener.borrarTodas()
        @JavascriptInterface fun bateria(): String {
            val i = registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED)) ?: return "{}"
            val nivel = i.getIntExtra(android.os.BatteryManager.EXTRA_LEVEL, -1)
            val escala = i.getIntExtra(android.os.BatteryManager.EXTRA_SCALE, 100).coerceAtLeast(1)
            val est = i.getIntExtra(android.os.BatteryManager.EXTRA_STATUS, -1)
            val carga = est == android.os.BatteryManager.BATTERY_STATUS_CHARGING || est == android.os.BatteryManager.BATTERY_STATUS_FULL
            return "{\"nivel\":${nivel * 100 / escala},\"cargando\":$carga,\"llena\":${est == android.os.BatteryManager.BATTERY_STATUS_FULL}}"
        }
        @JavascriptInterface fun alarma(): Double {
            val am = getSystemService(android.app.AlarmManager::class.java) ?: return 0.0
            return (am.nextAlarmClock?.triggerTime ?: 0L).toDouble()
        }
        @JavascriptInterface fun hayLinterna(): Boolean = idLinterna() != null
        @JavascriptInterface fun linterna(): Boolean {
            val id = idLinterna() ?: return false
            val cm = getSystemService(android.hardware.camera2.CameraManager::class.java) ?: return false
            return try { cm.setTorchMode(id, !luz); luz = !luz; luz } catch (_: Exception) { luz }
        }
        @JavascriptInterface fun camara() = runOnUiThread {
            val seg = Intent(android.provider.MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA_SECURE).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            try { startActivity(seg) } catch (_: Exception) {
                try { startActivity(Intent(android.provider.MediaStore.INTENT_ACTION_STILL_IMAGE_CAMERA).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (_: Exception) {}
            }
        }
        /** Tras un rato sin tocar: cerrar para que la pantalla de bloqueo normal apague la pantalla
         *  (al volver a encenderla, el relicario aparece otra vez). */
        @JavascriptInterface fun dormir() = runOnUiThread {
            val pm = getSystemService(android.os.PowerManager::class.java)
            if (pm?.isInteractive == true) { finish(); @Suppress("DEPRECATION") overridePendingTransition(0, android.R.anim.fade_out) }
        }
        @JavascriptInterface fun brillo(tenue: Boolean) = runOnUiThread {
            window.attributes = window.attributes.apply {
                screenBrightness = if (tenue) 0.06f else WindowManager.LayoutParams.BRIGHTNESS_OVERRIDE_NONE
            }
        }
        @JavascriptInterface fun estado(): String = Musica.estado()
        @JavascriptInterface fun playPausa() = Musica.playPausa()
        @JavascriptInterface fun siguiente() = Musica.siguiente()
        @JavascriptInterface fun anterior() = Musica.anterior()
        @JavascriptInterface fun escenaActual(): String = Reproductor.escenaActual()
        @JavascriptInterface fun notifs(): String = MusicaListener.resumen()
        @JavascriptInterface fun margenes(): String = "${arriba.toInt()},${abajo.toInt()}"
        @JavascriptInterface fun cerrar() = runOnUiThread { finish(); @Suppress("DEPRECATION") overridePendingTransition(0, android.R.anim.fade_out) }
        @JavascriptInterface fun abrirNotif(key: String) = runOnUiThread { pedirDesbloqueo { MusicaListener.abrir(key, this@BloqueoActivity); finish() } }
        @JavascriptInterface fun desbloquear(abrirApp: Boolean) = runOnUiThread {
            pedirDesbloqueo {
                if (abrirApp) startActivity(Intent(this@BloqueoActivity, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
                finish()
            }
        }
    }
}
