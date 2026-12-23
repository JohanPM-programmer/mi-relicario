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

    fun estado(): String {
        val c = control
        val o = JSONObject()
        val md = c?.metadata
        if (c == null || md == null) {
            o.put("hay", false)
            return o.toString()
        }
        val titulo = md.getString(MediaMetadata.METADATA_KEY_TITLE) ?: ""
        val artistaCrudo = md.getString(MediaMetadata.METADATA_KEY_ARTIST)
            ?: md.getString(MediaMetadata.METADATA_KEY_ALBUM_ARTIST) ?: ""
        val artista = limpiar(artistaCrudo)
        val dur = md.getLong(MediaMetadata.METADATA_KEY_DURATION)
        val ps = c.playbackState
        val sonando = ps?.state == PlaybackState.STATE_PLAYING
        var pos = ps?.position ?: 0L
        if (sonando && ps != null && ps.lastPositionUpdateTime > 0) {
            pos += ((SystemClock.elapsedRealtime() - ps.lastPositionUpdateTime) * ps.playbackSpeed).toLong()
        }
        if (dur > 0) pos = pos.coerceIn(0, dur)
        o.put("hay", titulo.isNotBlank())
        o.put("titulo", titulo)
        o.put("artista", artista)
        o.put("dur", dur)
        o.put("pos", pos)
        o.put("sonando", sonando)
        o.put("anuncio", esAnuncio(titulo, artistaCrudo, dur))
        val acc = ps?.actions ?: 0L
        o.put("puedeSaltar", (acc and PlaybackState.ACTION_SKIP_TO_NEXT) != 0L)
        o.put("puedeAdelantar", (acc and PlaybackState.ACTION_SEEK_TO) != 0L)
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
        if (c.playbackState?.state == PlaybackState.STATE_PLAYING) c.transportControls.pause()
        else c.transportControls.play()
    }

    fun play() { control?.transportControls?.play() }
    fun pausa() { control?.transportControls?.pause() }
    fun siguiente() { control?.transportControls?.skipToNext() }
    fun anterior() { control?.transportControls?.skipToPrevious() }
    fun irA(ms: Long) { control?.transportControls?.seekTo(ms) }
}
