package com.johan.mirelicario

import android.annotation.SuppressLint
import android.app.AppOpsManager
import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.graphics.Outline
import android.graphics.PixelFormat
import android.os.Handler
import android.os.Looper
import android.os.Process
import android.provider.Settings
import android.view.Gravity
import android.view.MotionEvent
import android.view.View
import android.view.ViewOutlineProvider
import android.view.WindowManager
import android.view.animation.OvershootInterpolator
import android.widget.ImageView
import kotlin.math.abs

/** Burbujita con Kitty que aparece encima de Spotify y abre Mi Relicario. */
class Burbuja(private val ctx: Context) {
    companion object {
        private const val SPOTIFY = "com.spotify.music"
        /** Mientras se instala una actualización, la burbuja se esconde para no estorbar. */
        @Volatile var pausadaHasta = 0L

        fun tienePermisoVentana(ctx: Context) = Settings.canDrawOverlays(ctx)

        fun tienePermisoUso(ctx: Context): Boolean {
            val ops = ctx.getSystemService(Context.APP_OPS_SERVICE) as AppOpsManager
            val modo = if (android.os.Build.VERSION.SDK_INT >= 29)
                ops.unsafeCheckOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
            else @Suppress("DEPRECATION") ops.checkOpNoThrow(AppOpsManager.OPSTR_GET_USAGE_STATS, Process.myUid(), ctx.packageName)
            return modo == AppOpsManager.MODE_ALLOWED
        }
    }

    private val wm = ctx.getSystemService(Context.WINDOW_SERVICE) as WindowManager
    private val usm = ctx.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
    private val prefs = ctx.getSharedPreferences("burbuja", Context.MODE_PRIVATE)
    private val h = Handler(Looper.getMainLooper())
    private var vista: ImageView? = null
    private var params: WindowManager.LayoutParams? = null
    private var activa = false
    private var desde = System.currentTimeMillis() - 60 * 60 * 1000L
    private var alFrente: String? = null
    private val dp = ctx.resources.displayMetrics.density

    private val vuelta = object : Runnable {
        override fun run() {
            if (!activa) return
            var espera = 3000L
            try {
                if (Musica.haySpotify() && tienePermisoVentana(ctx)) {
                    espera = 800L
                    actualizarAlFrente()
                    if (alFrente == SPOTIFY && !MainActivity.visible && System.currentTimeMillis() > pausadaHasta) mostrar() else ocultar()
                } else ocultar()
            } catch (_: Exception) {}
            h.postDelayed(this, espera)
        }
    }

    fun iniciar() {
        if (activa) return
        activa = true
        h.post(vuelta)
    }

    fun detener() {
        activa = false
        h.removeCallbacks(vuelta)
        ocultar()
    }

    private fun actualizarAlFrente() {
        val ahora = System.currentTimeMillis()
        val ev = usm.queryEvents(desde, ahora)
        val e = UsageEvents.Event()
        while (ev.hasNextEvent()) {
            ev.getNextEvent(e)
            if (e.eventType == UsageEvents.Event.ACTIVITY_RESUMED) alFrente = e.packageName
        }
        desde = ahora
    }

    @SuppressLint("ClickableViewAccessibility")
    private fun mostrar() {
        if (vista != null) return
        val tam = (60 * dp).toInt()
        val pantalla = ctx.resources.displayMetrics
        val p = WindowManager.LayoutParams(
            tam, tam,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE or WindowManager.LayoutParams.FLAG_LAYOUT_NO_LIMITS,
            PixelFormat.TRANSLUCENT
        ).apply {
            gravity = Gravity.TOP or Gravity.START
            x = prefs.getInt("x", pantalla.widthPixels - tam - (10 * dp).toInt())
            y = prefs.getInt("y", (pantalla.heightPixels * 0.55f).toInt())
        }
        val v = ImageView(ctx).apply {
            setImageResource(R.mipmap.ic_launcher)
            scaleType = ImageView.ScaleType.CENTER_CROP
            elevation = 8 * dp
            outlineProvider = object : ViewOutlineProvider() {
                override fun getOutline(view: View, o: Outline) { o.setOval(0, 0, view.width, view.height) }
            }
            clipToOutline = true
            contentDescription = "Abrir Mi Relicario"
            scaleX = 0f; scaleY = 0f
        }
        var x0 = 0; var y0 = 0; var tx = 0f; var ty = 0f; var movio = false
        v.setOnTouchListener { _, ev ->
            when (ev.action) {
                MotionEvent.ACTION_DOWN -> {
                    x0 = p.x; y0 = p.y; tx = ev.rawX; ty = ev.rawY; movio = false
                    v.animate().scaleX(0.9f).scaleY(0.9f).setDuration(80).start()
                }
                MotionEvent.ACTION_MOVE -> {
                    val dx = ev.rawX - tx; val dy = ev.rawY - ty
                    if (abs(dx) > 12 * dp || abs(dy) > 12 * dp) movio = true
                    if (movio) {
                        p.x = x0 + dx.toInt(); p.y = y0 + dy.toInt()
                        wm.updateViewLayout(v, p)
                    }
                }
                MotionEvent.ACTION_UP, MotionEvent.ACTION_CANCEL -> {
                    v.animate().scaleX(1f).scaleY(1f).setDuration(120).start()
                    if (movio) {
                        val ancho = ctx.resources.displayMetrics.widthPixels
                        p.x = if (p.x + tam / 2 < ancho / 2) (10 * dp).toInt() else ancho - tam - (10 * dp).toInt()
                        p.y = p.y.coerceIn((40 * dp).toInt(), ctx.resources.displayMetrics.heightPixels - tam - (60 * dp).toInt())
                        wm.updateViewLayout(v, p)
                        prefs.edit().putInt("x", p.x).putInt("y", p.y).apply()
                    } else if (ev.action == MotionEvent.ACTION_UP) {
                        abrirApp()
                    }
                }
            }
            true
        }
        try {
            wm.addView(v, p)
            vista = v; params = p
            v.animate().scaleX(1f).scaleY(1f).setDuration(380).setInterpolator(OvershootInterpolator(2.2f)).start()
        } catch (_: Exception) {}
    }

    private fun ocultar() {
        val v = vista ?: return
        vista = null
        try { wm.removeView(v) } catch (_: Exception) {}
    }

    private fun abrirApp() {
        ocultar()
        ctx.startActivity(Intent(ctx, MainActivity::class.java)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_REORDER_TO_FRONT))
    }
}
