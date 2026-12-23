package com.johan.mirelicario

import android.Manifest
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.media.MediaMetadata
import android.media.session.MediaSession
import android.media.session.PlaybackState
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Base64
import java.util.Calendar
import java.util.concurrent.TimeUnit

/** Reproductor propio de Mi Relicario en la pantalla de bloqueo y en las notificaciones.
 *  Copia lo que suena en Spotify, muestra la escena de la canción como portada
 *  y sus botones controlan Spotify. */
object Reproductor {
    private const val CANAL = "reproductor"
    private const val ID = 7
    private val main = Handler(Looper.getMainLooper())
    private var app: Context? = null
    private var sesion: MediaSession? = null
    private var portada: Bitmap? = null
    private var kitty: Bitmap? = null
    private var pendiente = false
    /* escena actual (la elige la app; con el celular bloqueado la elige el reproductor) */
    private var escena: String? = null
    private var fijo = false
    private var candidatos = listOf<String>()
    private var escenaPendiente: String? = null
    private var ultimaClave: String? = null
    private var conPortada: Set<String>? = null
    private val oyente: () -> Unit = { programar() }

    fun prefs(ctx: Context) = ctx.getSharedPreferences("app", Context.MODE_PRIVATE)
    fun activo(ctx: Context) = prefs(ctx).getBoolean("bloqueo", true)

    fun iniciar(ctx: Context) {
        app = ctx.applicationContext
        if (!Musica.oyentes.contains(oyente)) Musica.oyentes.add(oyente)
        programar()
    }

    fun detener() {
        Musica.oyentes.remove(oyente)
        quitar()
    }

    fun programar() {
        if (pendiente) return
        pendiente = true
        main.postDelayed({ pendiente = false; actualizar() }, 250)
    }

    private fun portadas(ctx: Context): Set<String> = conPortada ?: (try {
        ctx.assets.list("web/portadas")?.map { it.removeSuffix(".jpg") }?.toSet()
    } catch (_: Exception) { null } ?: emptySet()).also { conPortada = it }

    private fun cargarPortada(ctx: Context, id: String): Boolean = try {
        ctx.assets.open("web/portadas/$id.jpg").use { BitmapFactory.decodeStream(it) }?.let { portada = it; true } ?: false
    } catch (_: Exception) { false }

    /** La app avisa qué escena está mostrando, si está en modo fijo y qué escenas puede usar al azar. */
    fun ponerEscena(id: String, esFijo: Boolean, lista: List<String>) {
        val ctx = app ?: return
        escena = id; fijo = esFijo; escenaPendiente = null
        candidatos = lista.filter { it in portadas(ctx) }
        cargarPortada(ctx, id)
        programar()
    }

    fun escenaActual(): String = escena ?: ""

    /** Escena que eligió el reproductor mientras la app no se veía (se entrega una sola vez). */
    fun tomarPendiente(): String = (escenaPendiente ?: "").also { escenaPendiente = null }

    /** La app manda una foto de la escena que se está viendo (JPG en base64). */
    fun ponerPortada(b64: String) {
        try {
            val bytes = Base64.decode(b64, Base64.DEFAULT)
            val b = BitmapFactory.decodeByteArray(bytes, 0, bytes.size) ?: return
            portada = if (b.width > 512) Bitmap.createScaledBitmap(b, 512, 512 * b.height / b.width, true) else b
            programar()
        } catch (_: Exception) {}
    }

    private fun kitty(ctx: Context): Bitmap? {
        kitty?.let { return it }
        return try {
            ctx.assets.open("web/img/kitty-icono.png").use { BitmapFactory.decodeStream(it) }
                ?.let { Bitmap.createScaledBitmap(it, 512, 512, false) }.also { kitty = it }
        } catch (_: Exception) { null }
    }

    private fun dias(): Long {
        val inicio = Calendar.getInstance().apply { set(2026, Calendar.DECEMBER, 11, 0, 0, 0); set(Calendar.MILLISECOND, 0) }
        val hoy = Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }
        return TimeUnit.MILLISECONDS.toDays(hoy.timeInMillis - inicio.timeInMillis).coerceAtLeast(0)
    }

    private fun puedeNotificar(ctx: Context) =
        Build.VERSION.SDK_INT < 33 || ctx.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED

    private val acciones = object : MediaSession.Callback() {
        override fun onPlay() = Musica.play()
        override fun onPause() = Musica.pausa()
        override fun onSkipToNext() = Musica.siguiente()
        override fun onSkipToPrevious() = Musica.anterior()
        override fun onSeekTo(pos: Long) = Musica.irA(pos)
    }

    private fun actualizar() {
        val ctx = app ?: return
        if (!activo(ctx) || !puedeNotificar(ctx)) { quitar(); return }
        val c = Musica.ctrl()
        val md = c?.metadata
        if (c == null || md == null) { quitar(); return }
        val titulo = md.getString(MediaMetadata.METADATA_KEY_TITLE) ?: ""
        if (titulo.isBlank()) { quitar(); return }
        val crudo = md.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: ""
        val dur = md.getLong(MediaMetadata.METADATA_KEY_DURATION)
        val anuncio = Musica.esAnuncio(titulo, crudo, dur)
        val clave = "$titulo|$crudo"
        if (clave != ultimaClave) {
            /* cambió la canción con la app oculta (por ejemplo, desde la pantalla de bloqueo): elegir escena aquí */
            if (ultimaClave != null && !anuncio && !MainActivity.visible && !fijo) {
                val opciones = candidatos.filter { it != escena }
                if (opciones.isNotEmpty()) { val n = opciones.random(); escena = n; escenaPendiente = n; cargarPortada(ctx, n) }
            }
            ultimaClave = clave
        }
        val ps = c.playbackState
        val est = Musica.calcular()
        val sonando = est?.sonando ?: (ps?.state == PlaybackState.STATE_PLAYING)
        val d = dias()
        val juntos = if (d == 1L) "1 día juntos" else "$d días juntos"
        val arte = if (anuncio) kitty(ctx) else (portada ?: kitty(ctx))
        val tituloV = if (anuncio) "Un momentito…" else titulo
        val artistaV = if (anuncio) "Kitty espera contigo a que vuelva tu música" else Musica.limpiar(crudo)

        val s = sesion ?: MediaSession(ctx, "MiRelicario").also { it.setCallback(acciones, main); sesion = it }
        s.setMetadata(MediaMetadata.Builder()
            .putString(MediaMetadata.METADATA_KEY_TITLE, tituloV)
            .putString(MediaMetadata.METADATA_KEY_ARTIST, artistaV)
            .putString(MediaMetadata.METADATA_KEY_ALBUM, "Mi Relicario · $juntos")
            .putLong(MediaMetadata.METADATA_KEY_DURATION, if (anuncio) 0 else dur)
            .apply { if (arte != null) { putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, arte); putBitmap(MediaMetadata.METADATA_KEY_ART, arte) } }
            .build())
        val deSpotify = ps?.actions ?: 0L
        var mias = PlaybackState.ACTION_PLAY or PlaybackState.ACTION_PAUSE or PlaybackState.ACTION_PLAY_PAUSE
        if (!anuncio) mias = mias or (deSpotify and (PlaybackState.ACTION_SKIP_TO_NEXT or PlaybackState.ACTION_SKIP_TO_PREVIOUS or PlaybackState.ACTION_SEEK_TO))
        s.setPlaybackState(PlaybackState.Builder()
            .setActions(mias)
            .setState(if (sonando) PlaybackState.STATE_PLAYING else PlaybackState.STATE_PAUSED, est?.pos ?: (ps?.position ?: 0L), 1f, SystemClock.elapsedRealtime())
            .build())
        s.isActive = true

        val nm = ctx.getSystemService(NotificationManager::class.java)
        if (nm.getNotificationChannel(CANAL) == null) {
            nm.createNotificationChannel(NotificationChannel(CANAL, "Reproductor en la pantalla de bloqueo", NotificationManager.IMPORTANCE_LOW).apply {
                description = "Muestra la canción con la escena de Mi Relicario"
                setShowBadge(false)
                lockscreenVisibility = Notification.VISIBILITY_PUBLIC
            })
        }
        val abrir = PendingIntent.getActivity(ctx, 0,
            Intent(ctx, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val b = Notification.Builder(ctx, CANAL)
            .setSmallIcon(R.drawable.ic_notif)
            .setContentTitle(tituloV)
            .setContentText(artistaV)
            .setSubText("$juntos \uD83D\uDC97")
            .setContentIntent(abrir)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .setOngoing(sonando)
            .setShowWhen(false)
            .setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_TRANSPORT)
            .setColor(0xFFE07AA8.toInt())
        if (arte != null) b.setLargeIcon(arte)
        if (!anuncio) b.addAction(boton(ctx, "anterior", android.R.drawable.ic_media_previous, "Anterior"))
        b.addAction(if (sonando) boton(ctx, "pausa", android.R.drawable.ic_media_pause, "Pausa") else boton(ctx, "play", android.R.drawable.ic_media_play, "Reproducir"))
        if (!anuncio) b.addAction(boton(ctx, "siguiente", android.R.drawable.ic_media_next, "Siguiente"))
        val compacto = if (anuncio) intArrayOf(0) else intArrayOf(0, 1, 2)
        b.setStyle(Notification.MediaStyle().setMediaSession(s.sessionToken).setShowActionsInCompactView(*compacto))
        try { nm.notify(ID, b.build()) } catch (_: SecurityException) {}
    }

    private fun boton(ctx: Context, accion: String, icono: Int, texto: String): Notification.Action {
        val pi = PendingIntent.getBroadcast(ctx, accion.hashCode(),
            Intent(ctx, BotonReproductor::class.java).setAction(accion),
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        @Suppress("DEPRECATION")
        return Notification.Action.Builder(icono, texto, pi).build()
    }

    fun quitar() {
        val ctx = app ?: return
        ctx.getSystemService(NotificationManager::class.java).cancel(ID)
        sesion?.isActive = false
    }
}

/** Botones de la notificación (en celulares que no usan el reproductor del sistema). */
class BotonReproductor : BroadcastReceiver() {
    override fun onReceive(ctx: Context, i: Intent) {
        when (i.action) {
            "anterior" -> Musica.anterior()
            "play" -> Musica.play()
            "pausa" -> Musica.pausa()
            "siguiente" -> Musica.siguiente()
        }
    }
}
