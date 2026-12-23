plugins {
    id("com.android.application")
}

android {
    namespace = "com.dsh.deepseekchat"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.dsh.deepseekchat"
        minSdk = 24
        targetSdk = 34
        versionCode = 342
        versionName = "3.4.2"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
}
