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
        versionCode = 324
        versionName = "3.2.4"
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
