package com.johan.mirelicario

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.provider.Settings
import android.view.ViewGroup
import android.widget.FrameLayout
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : ComponentActivity() {
    companion object { @Volatile var visible = false }
    private lateinit var web: WebView
    private var listo = false
    private val actualizador by lazy { Actualizador(this) { js(it) } }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val cargador = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this).apply {
            layoutParams = ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
            setBackgroundColor(0xFFFFF2F7.toInt())
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.mediaPlaybackRequiresUserGesture = false
            addJavascriptInterface(Puente(), "Android")
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(view: WebView, req: WebResourceRequest): WebResourceResponse? =
                    cargador.shouldInterceptRequest(req.url)

                override fun shouldOverrideUrlLoading(view: WebView, req: WebResourceRequest): Boolean {
                    val u = req.url
                    if (u.host == "appassets.androidplatform.net") return false
                    abrirEnlace(u.toString())
                    return true
                }

                override fun onPageFinished(view: WebView, url: String) {
                    listo = true
                    enviarEstado()
                    actualizador.revisar()
                }
            }
        }
        // Si la app se actualizó, borra la memoria de pantallas viejas
        val prefs = getSharedPreferences("app", MODE_PRIVATE)
        if (prefs.getInt("version", -1) != BuildConfig.VERSION_CODE) {
            web.clearCache(true)
            prefs.edit().putInt("version", BuildConfig.VERSION_CODE).apply()
        }
        val raiz = FrameLayout(this).apply {
            setBackgroundColor(0xFFFFF2F7.toInt())
            addView(web)
        }
        setContentView(raiz)
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, ins ->
            val barras = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(barras.left, barras.top, barras.right, barras.bottom)
            WindowInsetsCompat.CONSUMED
        }
        esconderBotones()
        web.loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
        Musica.alCambiar = { runOnUiThread { enviarEstado() } }
    }

    override fun onResume() {
        super.onResume()
        visible = true
        Musica.conectar(this)
        if (listo) js("window.relicario&&relicario.alVolver()")
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) esconderBotones()
    }

    /** Esconde los botones de atrás/inicio; aparecen deslizando desde abajo. */
    private fun esconderBotones() {
        WindowInsetsControllerCompat(window, window.decorView).apply {
            systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            hide(WindowInsetsCompat.Type.navigationBars())
        }
    }

    override fun onPause() {
        visible = false
        super.onPause()
    }

    override fun onDestroy() {
        Musica.alCambiar = null
        super.onDestroy()
    }

    private fun enviarEstado() {
        if (listo) js("window.relicario&&relicario.actualizar(${Musica.estado()})")
    }

    private fun js(code: String) = runOnUiThread { web.evaluateJavascript(code, null) }

    private fun abrir(i: Intent): Boolean = try {
        startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); true
    } catch (e: ActivityNotFoundException) { false }

    fun abrirEnlace(url: String) {
        val u = Uri.parse(url)
        if (u.host == "open.spotify.com") {
            if (abrir(Intent(Intent.ACTION_VIEW, u).setPackage("com.spotify.music"))) return
        }
        abrir(Intent(Intent.ACTION_VIEW, u))
    }

    inner class Puente {
        @JavascriptInterface fun playPausa() = Musica.playPausa()
        @JavascriptInterface fun siguiente() = Musica.siguiente()
        @JavascriptInterface fun anterior() = Musica.anterior()
        @JavascriptInterface fun irA(ms: Double) = Musica.irA(ms.toLong())
        @JavascriptInterface fun estado(): String = Musica.estado()
        @JavascriptInterface fun tieneMusica(): Boolean = Musica.tienePermiso(this@MainActivity)
        @JavascriptInterface fun tieneBurbuja(): Boolean = Burbuja.tienePermisoVentana(this@MainActivity)
        @JavascriptInterface fun tieneUso(): Boolean = Burbuja.tienePermisoUso(this@MainActivity)
        @JavascriptInterface fun version(): String = BuildConfig.VERSION_NAME
        @JavascriptInterface fun abrirUrl(url: String) = abrirEnlace(url)
        @JavascriptInterface fun actualizar() = actualizador.descargar()

        @JavascriptInterface fun abrirSpotify() {
            val i = packageManager.getLaunchIntentForPackage("com.spotify.music")
            if (i == null || !abrir(i)) abrirEnlace("https://open.spotify.com/playlist/64Cpoqdc8Jbn4ejk4AtCjm")
        }

        @JavascriptInterface fun permiso(tipo: String) {
            val pkg = Uri.parse("package:$packageName")
            when (tipo) {
                "musica" -> abrir(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))
                "burbuja" -> abrir(Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, pkg))
                "uso" -> abrir(Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS))
                "app" -> abrir(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkg))
                "bateria" -> if (!abrir(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS)))
                    abrir(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, pkg))
            }
        }
    }
}
