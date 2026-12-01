package com.example.spendsmart

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class DueReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        if (ReminderScheduler.isEnabled(context)) {
            ReminderScheduler.checkAndNotify(context, isTest = false)
        }
    }
}
