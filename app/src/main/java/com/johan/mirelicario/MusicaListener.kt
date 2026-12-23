package com.johan.mirelicario

import android.app.Notification
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.service.notification.NotificationListenerService
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject

/** Servicio que Android activa con el permiso "Acceso a notificaciones".
 *  Gracias a él podemos leer y controlar lo que suena en Spotify,
 *  mantener viva la burbujita, el reproductor de la pantalla de bloqueo
 *  y mostrar el relicario al encender la pantalla. */
class MusicaListener : NotificationListenerService() {
    companion object {
        @Volatile private var inst: MusicaListener? = null

        /** Cuántas notificaciones hay y de qué apps (sin leer su contenido). */
        fun resumen(): String {
            val o = JSONObject().put("n", 0)
            val l = inst ?: return o.toString()
            val lista = try { l.activeNotifications } catch (_: Exception) { null } ?: return o.toString()
            val utiles = lista.filter {
                it.packageName != l.packageName && it.isClearable && !it.isOngoing &&
                    (it.notification.flags and Notification.FLAG_GROUP_SUMMARY) == 0
            }
            val apps = utiles.map { it.packageName }.distinct().take(3).map {
                try { l.packageManager.getApplicationLabel(l.packageManager.getApplicationInfo(it, 0)).toString() } catch (_: Exception) { it }
            }
            return o.put("n", utiles.size).put("apps", JSONArray(apps)).toString()
        }
    }

    private var burbuja: Burbuja? = null
    private var escuchando = false
    private val pantalla = object : BroadcastReceiver() {
        override fun onReceive(c: Context, i: Intent) {
            when (i.action) {
                Intent.ACTION_SCREEN_OFF -> Bloqueo.alApagar(this@MusicaListener)
                Intent.ACTION_SCREEN_ON -> Bloqueo.alEncender(this@MusicaListener)
            }
        }
    }

    override fun onListenerConnected() {
        inst = this
        Musica.conectar(this)
        Reproductor.iniciar(this)
        burbuja = (burbuja ?: Burbuja(this)).also { it.iniciar() }
        if (!escuchando) {
            ContextCompat.registerReceiver(this, pantalla, IntentFilter().apply { addAction(Intent.ACTION_SCREEN_ON); addAction(Intent.ACTION_SCREEN_OFF) }, ContextCompat.RECEIVER_NOT_EXPORTED)
            escuchando = true
        }
    }

    override fun onListenerDisconnected() {
        burbuja?.detener()
        Reproductor.detener()
        Musica.desconectar()
        soltar()
        inst = null
    }

    private fun soltar() {
        if (escuchando) { try { unregisterReceiver(pantalla) } catch (_: Exception) {}; escuchando = false }
    }

    override fun onDestroy() {
        burbuja?.detener()
        soltar()
        inst = null
        super.onDestroy()
    }
}
