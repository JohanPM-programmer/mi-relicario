package com.johan.mirelicario

import android.content.ComponentName
import android.content.Context
import android.media.MediaMetadata
import android.media.session.MediaController
import android.media.session.MediaSessionManager
import android.media.session.PlaybackState
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject

/** Lee la canción que suena en Spotify y la controla. */
object Musica {
    private const val SPOTIFY = "com.spotify.music"
    private val main = Handler(Looper.getMainLooper())
    private var gestor: MediaSessionManager? = null
    private var control: MediaController? = null
    var alCambiar: (() -> Unit)? = null
    /** Otros que quieren enterarse de los cambios (el reproductor de la pantalla de bloqueo). */
    val oyentes = mutableListOf<() -> Unit>()
    fun ctrl(): MediaController? = control

    private val cb = object : MediaController.Callback() {
        override fun onMetadataChanged(metadata: MediaMetadata?) = avisar()
        override fun onPlaybackStateChanged(state: PlaybackState?) = avisar()
        override fun onSessionDestroyed() { elegir(null) }
    }

    private val sesiones = MediaSessionManager.OnActiveSessionsChangedListener { lista -> elegir(lista) }

    fun haySpotify(): Boolean = control != null

    fun tienePermiso(ctx: Context): Boolean =
        NotificationManagerCompat.getEnabledListenerPackages(ctx).contains(ctx.packageName)

    fun conectar(ctx: Context) {
        main.post {
            if (!tienePermiso(ctx)) return@post
            val app = ctx.applicationContext
            val comp = ComponentName(app, MusicaListener::class.java)
            try {
                val g = gestor ?: (app.getSystemService(Context.MEDIA_SESSION_SERVICE) as MediaSessionManager).also {
                    it.addOnActiveSessionsChangedListener(sesiones, comp)
                    gestor = it
                }
                elegir(g.getActiveSessions(comp))
            } catch (e: SecurityException) {
                gestor = null
            }
        }
    }

    fun desconectar() {
        main.post {
            try { gestor?.removeOnActiveSessionsChangedListener(sesiones) } catch (_: Exception) {}
            gestor = null
            elegir(null)
        }
    }

    private fun elegir(lista: List<MediaController>?) {
        val nuevo = lista?.firstOrNull { it.packageName == SPOTIFY }
        if (nuevo?.sessionToken != control?.sessionToken) {
            control?.unregisterCallback(cb)
            control = nuevo
            nuevo?.registerCallback(cb, main)
        }
        avisar()
    }

    private fun avisar() { alCambiar?.invoke(); oyentes.toList().forEach { it() } }

    /** Lo que suena, corregido: si Spotify se queda "cambiando de canción" o en error
     *  (por ejemplo, Spotify gratis sin saltos) con la misma canción, se sigue contando desde donde iba. */
    data class Est(val titulo: String, val crudo: String, val dur: Long, val sonando: Boolean, val pos: Long, val aviso: String, val acciones: Long)
    private var okSonando = false
    private var okPos = 0L
    private var okT = 0L
    private var okTitulo = ""
    private var recuperando = false

    @Synchronized fun calcular(): Est? {
        val c = control ?: return null
        val md = c.metadata ?: return null
        val titulo = md.getString(MediaMetadata.METADATA_KEY_TITLE) ?: ""
        val crudo = md.getString(MediaMetadata.METADATA_KEY_ARTIST) ?: md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: ""
        val dur = md.getLong(MediaMetadata.METADATA_KEY_DURATION)
        val ps = c.playbackState
        val ahora = SystemClock.elapsedRealtime()
        val st = ps?.state ?: PlaybackState.STATE_NONE
        /* "cambiando de canción" o error con la misma canción (Spotify gratis sin saltos): la música sigue */
        val trabado = st == PlaybackState.STATE_ERROR || st == PlaybackState.STATE_SKIPPING_TO_NEXT || st == PlaybackState.STATE_SKIPPING_TO_PREVIOUS
        /* cargando: se mantiene el estado y la barra se queda quieta */
        val cargando = st == PlaybackState.STATE_BUFFERING || st == PlaybackState.STATE_CONNECTING
        val aviso = if (st == PlaybackState.STATE_ERROR || ps?.errorMessage != null) "sinSaltos" else ""
        var sonando: Boolean
        var pos: Long
        val misma = titulo == okTitulo && okT > 0
        if (trabado && misma) {
            sonando = okSonando
            pos = okPos + if (okSonando) ahora - okT else 0
            recuperando = true
        } else if (cargando && misma) {
            sonando = okSonando
            pos = okPos
        } else {
            sonando = st == PlaybackState.STATE_PLAYING
            pos = ps?.position ?: 0L
            if (sonando && ps != null && ps.lastPositionUpdateTime > 0) pos += ((ahora - ps.lastPositionUpdateTime) * ps.playbackSpeed).toLong()
            if (!misma) recuperando = false
            else if (recuperando) {
                /* después de trabarse, Spotify a veces vuelve diciendo 0:00 aunque la canción siguió */
                val estimado = okPos + if (okSonando) ahora - okT else 0
                if (sonando && pos < 2500 && estimado > pos + 3000) pos = estimado else recuperando = false
            }
        }
        if (dur > 0) pos = pos.coerceIn(0, dur)
        okSonando = sonando; okPos = pos; okT = ahora; okTitulo = titulo
        return Est(titulo, crudo, dur, sonando, pos, aviso, ps?.actions ?: 0L)
    }

    fun estado(): String {
        val o = JSONObject()
        val e = calcular()
        if (e == null) { o.put("hay", false); return o.toString() }
        o.put("hay", e.titulo.isNotBlank())
        o.put("titulo", e.titulo)
        o.put("artista", limpiar(e.crudo))
        o.put("dur", e.dur)
        o.put("pos", e.pos)
        o.put("sonando", e.sonando)
        o.put("anuncio", esAnuncio(e.titulo, e.crudo, e.dur))
        o.put("aviso", e.aviso)
        o.put("puedeSaltar", (e.acciones and PlaybackState.ACTION_SKIP_TO_NEXT) != 0L)
        o.put("puedeAdelantar", (e.acciones and PlaybackState.ACTION_SEEK_TO) != 0L)
        return o.toString()
    }

    /** Quita lo que Spotify agrega al artista, como " • Recommended for you". */
    fun limpiar(a: String): String = a.split(" • ", " · ").first().trim()

    fun esAnuncio(t: String, a: String, dur: Long): Boolean {
        val tl = t.lowercase().trim()
        val al = a.lowercase().trim()
        val inicios = listOf("anuncio", "advertisement", "publicidad", "ad •", "patrocinado", "sponsored")
        if (inicios.any { al.startsWith(it) }) return true
        if (Regex("""\b\d+\s*(de|of)\s*\d+\b""").containsMatchIn(al) && dur in 1..65_000) return true
        if (a.isBlank() && t.isNotBlank()) return true
        if (tl in listOf("advertisement", "anuncio", "publicidad", "spotify")) return true
        if (al == "spotify" && dur in 1..65_000) return true
        return false
    }

    fun playPausa() {
        val c = control ?: return
        if (calcular()?.sonando == true) c.transportControls.pause() else c.transportControls.play()
    }

    fun play() { control?.transportControls?.play() }
    fun pausa() { control?.transportControls?.pause() }
    fun siguiente() { control?.transportControls?.skipToNext() }
    fun anterior() { control?.transportControls?.skipToPrevious() }
    fun irA(ms: Long) { control?.transportControls?.seekTo(ms) }
}
