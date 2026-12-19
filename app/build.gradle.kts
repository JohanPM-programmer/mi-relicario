plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val codigo = (project.findProperty("versionCode") as String?)?.toIntOrNull() ?: 1
val ks = file("release.jks")

android {
    namespace = "com.johan.mirelicario"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.johan.mirelicario"
        minSdk = 26
        targetSdk = 35
        versionCode = codigo
        versionName = "1.0.$codigo"
    }

    signingConfigs {
        create("relicario") {
            if (ks.exists()) {
                storeFile = ks
                storePassword = System.getenv("KS_PASS")
                keyAlias = System.getenv("KEY_ALIAS")
                keyPassword = System.getenv("KEY_PASS")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            signingConfig = if (ks.exists()) signingConfigs.getByName("relicario")
                            else signingConfigs.getByName("debug")
        }
    }

    buildFeatures { buildConfig = true }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
}

dependencies {
    implementation("androidx.core:core-ktx:1.13.1")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.webkit:webkit:1.12.1")
}
