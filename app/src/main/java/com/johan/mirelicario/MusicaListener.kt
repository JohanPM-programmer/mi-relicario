package com.johan.mirelicario

import android.service.notification.NotificationListenerService

/** Servicio que Android activa con el permiso "Acceso a notificaciones".
 *  Gracias a él podemos leer y controlar lo que suena en Spotify. */
class MusicaListener : NotificationListenerService() {
    override fun onListenerConnected() {
        Musica.conectar(this)
    }

    override fun onListenerDisconnected() {
        Musica.desconectar()
    }
}
