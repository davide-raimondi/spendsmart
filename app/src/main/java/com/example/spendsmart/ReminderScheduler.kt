package com.example.spendsmart

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import java.util.Calendar
import java.util.Locale

object ReminderScheduler {
    private const val PREFS_NAME = "spendsmart_prefs"
    private const val KEY_EXPENSES = "expenses_json"
    private const val KEY_PAYMENTS = "payments_json"
    private const val KEY_ENABLED = "reminder_enabled"
    private const val KEY_HOUR = "reminder_hour"
    private const val KEY_MINUTE = "reminder_minute"

    const val CHANNEL_ID = "spendsmart_reminders"
    private const val NOTIFICATION_ID = 1001
    private const val REQUEST_CODE = 2001

    fun syncData(context: Context, expensesJson: String, paymentsJson: String) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_EXPENSES, expensesJson)
            .putString(KEY_PAYMENTS, paymentsJson)
            .apply()
    }

    fun isEnabled(context: Context): Boolean =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getBoolean(KEY_ENABLED, false)

    fun getHour(context: Context): Int =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getInt(KEY_HOUR, 9)

    fun getMinute(context: Context): Int =
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).getInt(KEY_MINUTE, 0)

    fun saveAndApply(context: Context, enabled: Boolean, hour: Int, minute: Int) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean(KEY_ENABLED, enabled)
            .putInt(KEY_HOUR, hour.coerceIn(0, 23))
            .putInt(KEY_MINUTE, minute.coerceIn(0, 59))
            .apply()

        if (enabled) {
            scheduleDaily(context, hour.coerceIn(0, 23), minute.coerceIn(0, 59))
        } else {
            cancel(context)
        }
    }

    fun scheduleDaily(context: Context, hour: Int, minute: Int) {
        ensureChannel(context)
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val pendingIntent = buildPendingIntent(context)

        val trigger = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= System.currentTimeMillis()) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }

        alarmManager.setInexactRepeating(
            AlarmManager.RTC_WAKEUP,
            trigger.timeInMillis,
            AlarmManager.INTERVAL_DAY,
            pendingIntent
        )
    }

    fun cancel(context: Context) {
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        alarmManager.cancel(buildPendingIntent(context))
    }

    fun checkAndNotify(context: Context, isTest: Boolean = false): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                android.Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) return false
        }

        ensureChannel(context)
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val expensesJson = prefs.getString(KEY_EXPENSES, "[]") ?: "[]"
        val paymentsJson = prefs.getString(KEY_PAYMENTS, "{}") ?: "{}"

        val now = Calendar.getInstance()
        val summary = DueReminderEvaluator.evaluate(
            expensesJson,
            paymentsJson,
            now.get(Calendar.YEAR),
            now.get(Calendar.MONTH),
            now.get(Calendar.DAY_OF_MONTH)
        )

        val hasItems = summary.dueTodayNames.isNotEmpty() || summary.overdueNames.isNotEmpty()
        if (!hasItems && !isTest) return false

        val title: String
        val shortText: String
        val bigText: String

        if (!hasItems) {
            title = "💸 SpendSmart — Tutto in ordine!"
            shortText = "Nessuna spesa in scadenza oggi o scaduta."
            bigText = shortText
        } else {
            val parts = mutableListOf<String>()
            if (summary.dueTodayNames.isNotEmpty()) {
                parts.add("${summary.dueTodayNames.size} in scadenza oggi")
            }
            if (summary.overdueNames.isNotEmpty()) {
                parts.add("${summary.overdueNames.size} scadute")
            }
            title = "💸 Scadenze SpendSmart"
            shortText = String.format(
                Locale.ITALY,
                "%s · Totale %.2f €",
                parts.joinToString(" · "),
                summary.totalAmount
            )

            val lines = mutableListOf<String>()
            if (summary.dueTodayNames.isNotEmpty()) {
                lines.add("⏰ Scadono oggi: " + summary.dueTodayNames.joinToString(", "))
            }
            if (summary.overdueNames.isNotEmpty()) {
                lines.add("⚠️ Scadute: " + summary.overdueNames.joinToString(", "))
            }
            bigText = lines.joinToString("\n")
        }

        val openIntent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }
        val contentIntent = PendingIntent.getActivity(
            context,
            0,
            openIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle(title)
            .setContentText(shortText)
            .setStyle(NotificationCompat.BigTextStyle().bigText(bigText))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(contentIntent)
            .build()

        NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
        return true
    }

    fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val existing = manager.getNotificationChannel(CHANNEL_ID)
            if (existing == null) {
                val channel = NotificationChannel(
                    CHANNEL_ID,
                    "Promemoria Scadenze",
                    NotificationManager.IMPORTANCE_DEFAULT
                ).apply {
                    description = "Notifiche giornaliere per spese in scadenza oggi o scadute"
                }
                manager.createNotificationChannel(channel)
            }
        }
    }

    private fun buildPendingIntent(context: Context): PendingIntent {
        val intent = Intent(context, DueReminderReceiver::class.java)
        return PendingIntent.getBroadcast(
            context,
            REQUEST_CODE,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
    }
}
