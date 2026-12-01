package com.example.spendsmart

import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class SpendSmartAssetsTest {
    @Test
    fun webAssets_existAndAreNotEmpty() {
        val assetsDir = File("src/main/assets")
        val requiredFiles = listOf("index.html", "styles.css", "script.js", "logo.png")
        requiredFiles.forEach { name ->
            val file = File(assetsDir, name)
            assertTrue("Expected asset $name to exist", file.exists())
            assertTrue("Expected asset $name to be non-empty", file.length() > 0L)
        }
    }
}
