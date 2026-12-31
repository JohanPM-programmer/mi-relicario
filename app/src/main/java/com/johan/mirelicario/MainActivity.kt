package com.johan.mirelicario

import android.animation.ValueAnimator
import android.annotation.SuppressLint
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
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
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader

class MainActivity : ComponentActivity() {
    companion object { @Volatile var visible = false }
    private lateinit var web: WebView
    private lateinit var raiz: FrameLayout
    private var colorActual = 0xFFFFF2F7.toInt()
    private var listo = false
    private val actualizador by lazy { Actualizador(this) { js(it) } }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        @Suppress("DEPRECATION")
        window.statusBarColor = Color.TRANSPARENT
        @Suppress("DEPRECATION")
        window.navigationBarColor = Color.TRANSPARENT
        if (Build.VERSION.SDK_INT >= 29) window.isNavigationBarContrastEnforced = false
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
        raiz = FrameLayout(this).apply {
            setBackgroundColor(0xFFFFF2F7.toInt())
            addView(web)
        }
        setContentView(raiz)
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, ins ->
            val barras = ins.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(barras.left, barras.top, barras.right, barras.bottom)
            WindowInsetsCompat.CONSUMED
        }
        web.loadUrl("https://appassets.androidplatform.net/assets/web/index.html")
        Musica.alCambiar = { runOnUiThread { enviarEstado() } }
    }

    override fun onResume() {
        super.onResume()
        visible = true
        Musica.conectar(this)
        Reproductor.iniciar(this)
        /* si Android detuvo el servicio de notificaciones (ahorro de batería), volver a activarlo */
        MusicaListener.revivir(this)
        revisarServicio()
        pedirNotificaciones()
        if (listo) js("window.relicario&&relicario.alVolver()")
    }

    private var avisoServicio = false
    /** Si el celular sigue con el servicio apagado, explicar cómo dejar que la app funcione en segundo plano (una vez por apertura). */
    private fun revisarServicio() {
        if (avisoServicio || !Musica.tienePermiso(this)) return
        android.os.Handler(mainLooper).postDelayed({
            if (MusicaListener.conectado || isFinishing || !visible || avisoServicio) return@postDelayed
            avisoServicio = true
            val pm = getSystemService(android.os.PowerManager::class.java)
            val libre = pm?.isIgnoringBatteryOptimizations(packageName) == true
            val d = android.app.AlertDialog.Builder(this)
                .setTitle("Tu celular pausó la burbujita 💗")
                .setNegativeButton("Ahora no", null)
            if (!libre) d.setMessage("Para que la burbujita y la pantalla del relicario no se apaguen solas, deja que Mi Relicario funcione sin restricciones de batería.")
                .setPositiveButton("Permitir") { _, _ ->
                    if (!abrir(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, android.net.Uri.parse("package:$packageName"))))
                        abrir(Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS))
                }
            else d.setMessage("Apaga y vuelve a prender el permiso de notificaciones de Mi Relicario para despertarla.")
                .setPositiveButton("Abrir ajustes") { _, _ -> abrir(Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)) }
            d.show()
        }, 5000)
    }

    override fun onPause() {
        visible = false
        super.onPause()
    }

    override fun onDestroy() {
        Musica.alCambiar = null
        super.onDestroy()
    }

    /** Android 13+: pedir una sola vez permiso para mostrar el reproductor en la pantalla de bloqueo. */
    private fun pedirNotificaciones() {
        if (Build.VERSION.SDK_INT < 33 || !Reproductor.activo(this)) return
        if (checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == android.content.pm.PackageManager.PERMISSION_GRANTED) return
        val p = getSharedPreferences("app", MODE_PRIVATE)
        if (p.getBoolean("pidioNotif", false)) return
        p.edit().putBoolean("pidioNotif", true).apply()
        requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 7)
    }

    @Deprecated("Deprecated in Java")
    @Suppress("DEPRECATION")
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        Reproductor.programar()
        if (listo) js("window.relicario&&relicario.alVolver&&relicario.alVolver()")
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

    /** Pinta las franjas de arriba y abajo del mismo color que la escena (con el brillo
     *  blanco que tiene la página arriba y abajo), con un cambio suave. */
    private fun pintarFondo(hex: String) {
        val nuevo = try { Color.parseColor(hex) } catch (e: Exception) { return }
        if (nuevo == colorActual) return
        ValueAnimator.ofArgb(colorActual, nuevo).apply {
            duration = 1000
            addUpdateListener {
                val c = it.animatedValue as Int
                raiz.background = GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM,
                    intArrayOf(conBlanco(c, 0.52f), c, conBlanco(c, 0.32f)))
            }
            start()
        }
        colorActual = nuevo
    }

    private fun conBlanco(c: Int, a: Float): Int = Color.rgb(
        (Color.red(c) + (255 - Color.red(c)) * a).toInt(),
        (Color.green(c) + (255 - Color.green(c)) * a).toInt(),
        (Color.blue(c) + (255 - Color.blue(c)) * a).toInt())

    inner class Puente {
        @JavascriptInterface fun colorFondo(hex: String) = runOnUiThread { pintarFondo(hex) }
        @JavascriptInterface fun vibrar() = runOnUiThread { web.performHapticFeedback(android.view.HapticFeedbackConstants.LONG_PRESS, android.view.HapticFeedbackConstants.FLAG_IGNORE_VIEW_SETTING) }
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
        @JavascriptInterface fun esPruebas(): Boolean = actualizador.pruebas
        @JavascriptInterface fun cambiarPruebas(): Boolean {
            actualizador.pruebas = !actualizador.pruebas
            actualizador.revisar()
            return actualizador.pruebas
        }

        @JavascriptInterface fun portada(b64: String) = Reproductor.ponerPortada(b64)
        @JavascriptInterface fun escena(id: String, fijo: Boolean, lista: String) =
            Reproductor.ponerEscena(id, fijo, lista.split(",").filter { it.isNotBlank() })
        @JavascriptInterface fun escenaPendiente(): String = Reproductor.tomarPendiente()
        @JavascriptInterface fun escenaNativa(): String = Reproductor.escenaActual()
        @JavascriptInterface fun enPantalla(): Boolean = visible
        @JavascriptInterface fun modoBloqueo(): Boolean = Bloqueo.activo(this@MainActivity)
        @JavascriptInterface fun cambiarModoBloqueo(on: Boolean) { Reproductor.prefs(this@MainActivity).edit().putBoolean("modoBloqueo", on).apply() }
        @JavascriptInterface fun probarBloqueo() = runOnUiThread { startActivity(Intent(this@MainActivity, BloqueoActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)) }
        @JavascriptInterface fun bloqueoActivo(): Boolean = Reproductor.activo(this@MainActivity)
        @JavascriptInterface fun notifPermitida(): Boolean = Build.VERSION.SDK_INT < 33 ||
            checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) == android.content.pm.PackageManager.PERMISSION_GRANTED
        @JavascriptInterface fun cambiarBloqueo(on: Boolean) = runOnUiThread {
            Reproductor.prefs(this@MainActivity).edit().putBoolean("bloqueo", on).apply()
            if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                if (shouldShowRequestPermissionRationale(android.Manifest.permission.POST_NOTIFICATIONS) || !getSharedPreferences("app", MODE_PRIVATE).getBoolean("pidioNotif", false))
                    requestPermissions(arrayOf(android.Manifest.permission.POST_NOTIFICATIONS), 7)
                else abrir(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, packageName))
            }
            Reproductor.iniciar(this@MainActivity)
            Reproductor.programar()
        }
        /** Abre los ajustes de notificaciones de Spotify para que Ale apague su reproductor. */
        @JavascriptInterface fun ajustesSpotify() {
            val sp = "com.spotify.music"
            if (!abrir(Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, sp)))
                abrir(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:$sp")))
        }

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
