package com.johan.mirelicario

import android.app.Notification
import android.content.BroadcastReceiver
import android.content.ComponentName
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
        val conectado: Boolean get() = inst != null

        /** Revive el servicio: primero lo pide normal y, si el sistema no responde, lo apaga y prende (MyOS, MagicOS). */
        fun revivir(ctx: Context) {
            if (inst != null || !Musica.tienePermiso(ctx)) return
            val cn = ComponentName(ctx, MusicaListener::class.java)
            try { NotificationListenerService.requestRebind(cn) } catch (_: Exception) {}
            android.os.Handler(android.os.Looper.getMainLooper()).postDelayed({
                if (inst == null) try {
                    val pm = ctx.packageManager
                    pm.setComponentEnabledSetting(cn, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_DISABLED, android.content.pm.PackageManager.DONT_KILL_APP)
                    pm.setComponentEnabledSetting(cn, android.content.pm.PackageManager.COMPONENT_ENABLED_STATE_ENABLED, android.content.pm.PackageManager.DONT_KILL_APP)
                    NotificationListenerService.requestRebind(cn)
                } catch (_: Exception) {}
            }, 2000)
        }

        /** Últimas notificaciones para la pantalla del relicario, respetando la privacidad
         *  que el celular tenga configurada para la pantalla de bloqueo. */
        fun resumen(): String {
            val o = JSONObject().put("n", 0)
            val l = inst ?: return o.toString()
            val lista = try { l.activeNotifications } catch (_: Exception) { null } ?: return o.toString()
            val utiles = lista.filter {
                it.packageName != l.packageName && it.packageName != "com.spotify.music" && it.isClearable && !it.isOngoing &&
                    (it.notification.flags and Notification.FLAG_GROUP_SUMMARY) == 0
            }.sortedByDescending { it.postTime }
            o.put("n", utiles.size)
            val cr = l.contentResolver
            val mostrar = try { android.provider.Settings.Secure.getInt(cr, "lock_screen_show_notifications", 1) == 1 } catch (_: Exception) { true }
            val privadas = try { android.provider.Settings.Secure.getInt(cr, "lock_screen_allow_private_notifications", 1) == 1 } catch (_: Exception) { true }
            val items = JSONArray()
            if (mostrar) for (sbn in utiles.take(3)) {
                val n = sbn.notification
                if (n.visibility == Notification.VISIBILITY_SECRET) continue
                val app = try { l.packageManager.getApplicationLabel(l.packageManager.getApplicationInfo(sbn.packageName, 0)).toString() } catch (_: Exception) { sbn.packageName }
                val ver = if (privadas || n.visibility == Notification.VISIBILITY_PUBLIC) n else n.publicVersion
                val ex = ver?.extras
                val titulo = (ex?.getCharSequence(Notification.EXTRA_CONVERSATION_TITLE) ?: ex?.getCharSequence(Notification.EXTRA_TITLE))?.toString() ?: ""
                val texto = (ex?.getCharSequence(Notification.EXTRA_TEXT) ?: ex?.getCharSequence(Notification.EXTRA_BIG_TEXT))?.toString() ?: ""
                items.put(JSONObject().put("k", sbn.key).put("app", app).put("t", if (ver == null) "" else titulo)
                    .put("x", if (ver == null) "" else texto.take(90)).put("h", sbn.postTime))
            }
            return o.put("items", items).toString()
        }

        /** Borra una notificación (deslizándola a un lado) o todas las que se pueden borrar. */
        fun borrar(key: String) { try { inst?.cancelNotification(key) } catch (_: Exception) {} }
        fun borrarTodas() { try { inst?.cancelAllNotifications() } catch (_: Exception) {} }

        /** Abre una notificación (después de desbloquear). */
        fun abrir(key: String, ctx: android.content.Context): Boolean {
            val l = inst ?: return false
            val sbn = try { l.activeNotifications?.firstOrNull { it.key == key } } catch (_: Exception) { null } ?: return false
            val pi = sbn.notification.contentIntent ?: return false
            return try {
                /* Android 14+: hay que permitir expresamente que la notificación abra su app */
                val op = android.app.ActivityOptions.makeBasic()
                if (android.os.Build.VERSION.SDK_INT >= 34) op.setPendingIntentBackgroundActivityStartMode(android.app.ActivityOptions.MODE_BACKGROUND_ACTIVITY_START_ALLOWED)
                pi.send(ctx, 0, null, null, null, null, op.toBundle())
                if ((sbn.notification.flags and android.app.Notification.FLAG_AUTO_CANCEL) != 0) try { l.cancelNotification(key) } catch (_: Exception) {}
                true
            } catch (_: Exception) { false }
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
        /* si el sistema lo desconectó, pedir que lo vuelva a conectar enseguida */
        try { NotificationListenerService.requestRebind(ComponentName(this, MusicaListener::class.java)) } catch (_: Exception) {}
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
