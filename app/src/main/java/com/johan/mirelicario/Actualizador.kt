package com.johan.mirelicario

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL
import kotlin.concurrent.thread

/** Busca versiones nuevas en GitHub, descarga el APK y abre el instalador. */
class Actualizador(private val act: Activity, private val js: (String) -> Unit) {
    private val base = "https://api.github.com/repos/JohanPM-programmer/mi-relicario/releases"
    private val prefs = act.getSharedPreferences("app", Activity.MODE_PRIVATE)

    /** Modo pruebas: recibe también las mini actualizaciones (versiones de prueba). */
    var pruebas: Boolean
        get() = prefs.getBoolean("pruebas", false)
        set(v) { prefs.edit().putBoolean("pruebas", v).apply() }
    private var apkUrl: String? = null
    private var bajando = false
    private var descargado = false

    private fun instalar(f: File) {
        Burbuja.pausadaHasta = System.currentTimeMillis() + 3 * 60_000L
        val uri = FileProvider.getUriForFile(act, "${act.packageName}.archivos", f)
        act.startActivity(Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK))
    }

    fun revisar() {
        thread {
            try {
                val c = URL(if (pruebas) "$base?per_page=10" else "$base/latest").openConnection() as HttpURLConnection
                c.setRequestProperty("Accept", "application/vnd.github+json")
                c.connectTimeout = 10_000; c.readTimeout = 10_000
                if (c.responseCode != 200) return@thread
                val txt = c.inputStream.bufferedReader().readText()
                val o = if (pruebas) {
                    val lista = org.json.JSONArray(txt)
                    var mejor: JSONObject? = null
                    for (i in 0 until lista.length()) {
                        val r = lista.getJSONObject(i)
                        if (r.optBoolean("draft")) continue
                        val n = r.optString("tag_name").substringAfterLast('.').toIntOrNull() ?: continue
                        val m = mejor?.optString("tag_name")?.substringAfterLast('.')?.toIntOrNull() ?: -1
                        if (n > m) mejor = r
                    }
                    mejor ?: return@thread
                } else JSONObject(txt)
                val tag = o.optString("tag_name")
                val codigo = tag.substringAfterLast('.').toIntOrNull() ?: return@thread
                if (codigo <= BuildConfig.VERSION_CODE) return@thread
                val assets = o.optJSONArray("assets") ?: return@thread
                var url: String? = null
                for (i in 0 until assets.length()) {
                    val a = assets.getJSONObject(i)
                    if (a.optString("name").endsWith(".apk")) url = a.optString("browser_download_url")
                }
                if (url != null && url != apkUrl) descargado = false
                if (url != null) apkUrl = url
                if (url != null) js("window.relicario&&relicario.hayVersion(${JSONObject.quote(tag)},${o.optBoolean("prerelease")})")
            } catch (_: Exception) {}
        }
    }

    fun descargar() {
        val url = apkUrl ?: return
        if (!act.packageManager.canRequestPackageInstalls()) {
            js("window.relicario&&relicario.pideOrigen()")
            act.startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${act.packageName}")))
            return
        }
        if (bajando) return
        val listo = File(File(act.cacheDir, "actualizaciones"), "MiRelicario.apk")
        if (descargado && listo.exists()) { instalar(listo); return }
        bajando = true
        thread {
            val dir = File(act.cacheDir, "actualizaciones").apply { mkdirs() }
            val f = File(dir, "MiRelicario.apk")
            val tmp = File(dir, "MiRelicario.apk.part")
            var ok = false
            for (intento in 1..3) {
                try {
                    tmp.delete()
                    val c = URL(url).openConnection() as HttpURLConnection
                    c.instanceFollowRedirects = true
                    c.connectTimeout = 20_000; c.readTimeout = 45_000
                    c.setRequestProperty("User-Agent", "MiRelicario/${BuildConfig.VERSION_CODE}")
                    c.setRequestProperty("Accept", "application/octet-stream")
                    if (c.responseCode !in 200..299) throw java.io.IOException("HTTP ${c.responseCode}")
                    val total = c.contentLengthLong
                    var hecho = 0L
                    var ultimo = -1
                    c.inputStream.use { inp ->
                        tmp.outputStream().use { out ->
                            val buf = ByteArray(64 * 1024)
                            while (true) {
                                val n = inp.read(buf); if (n < 0) break
                                out.write(buf, 0, n); hecho += n
                                if (total > 0) {
                                    val p = (hecho * 100 / total).toInt()
                                    if (p != ultimo) { ultimo = p; js("window.relicario&&relicario.progreso($p)") }
                                }
                            }
                        }
                    }
                    if (total > 0 && hecho != total) throw java.io.IOException("incompleto")
                    if (hecho < 100_000) throw java.io.IOException("muy chico")
                    f.delete()
                    if (!tmp.renameTo(f)) throw java.io.IOException("no se pudo guardar")
                    ok = true
                    break
                } catch (e: Exception) {
                    if (intento < 3) { js("window.relicario&&relicario.progreso(0)"); Thread.sleep(1500L * intento) }
                }
            }
            bajando = false
            if (ok) {
                descargado = true
                js("window.relicario&&relicario.progreso(100)")
                act.runOnUiThread { instalar(f) }
            } else js("window.relicario&&relicario.errorDescarga()")
        }
    }
}
