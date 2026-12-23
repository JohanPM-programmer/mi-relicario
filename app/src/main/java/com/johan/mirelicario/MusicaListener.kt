package com.johan.mirelicario

import android.service.notification.NotificationListenerService

/** Servicio que Android activa con el permiso "Acceso a notificaciones".
 *  Gracias a él podemos leer y controlar lo que suena en Spotify,
 *  y mantener viva la burbujita sobre Spotify. */
class MusicaListener : NotificationListenerService() {
    private var burbuja: Burbuja? = null

    override fun onListenerConnected() {
        Musica.conectar(this)
        Reproductor.iniciar(this)
        burbuja = (burbuja ?: Burbuja(this)).also { it.iniciar() }
    }

    override fun onListenerDisconnected() {
        burbuja?.detener()
        Reproductor.detener()
        Musica.desconectar()
    }

    override fun onDestroy() {
        burbuja?.detener()
        super.onDestroy()
    }
}
