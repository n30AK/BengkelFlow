// ============================================================
//  BaganWebViewActivity — tampilkan bagan sistem (asset HTML)
// ============================================================
package com.bengkelflow.mekanik

import android.os.Bundle
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.appcompat.app.AppCompatActivity

class BaganWebViewActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_bagan)
        val webView: WebView = findViewById(R.id.webView)

        webView.settings.javaScriptEnabled = true
        webView.settings.domStorageEnabled = true
        webView.setBackgroundColor(0x00000000)
        webView.webViewClient = WebViewClient()

        val url = intent.getStringExtra("url") ?: "file:///android_asset/bagan.html"
        val title = intent.getStringExtra("title")
        if (title != null) supportActionBar?.title = title
        // Enable internet for enterprise dashboard
        webView.loadUrl(url)
    }
}
