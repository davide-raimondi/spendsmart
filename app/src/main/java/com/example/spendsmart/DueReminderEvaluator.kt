package com.example.spendsmart

import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar
import java.util.Locale
import kotlin.math.min

data class DueSummary(
    val dueTodayNames: List<String>,
    val overdueNames: List<String>,
    val totalAmount: Double
)

object DueReminderEvaluator {

    fun evaluate(
        expensesJson: String,
        paymentsJson: String,
        year: Int,
        monthZeroBased: Int,
        dayOfMonth: Int
    ): DueSummary {
        val expenses = try {
            JSONArray(expensesJson)
        } catch (_: Exception) {
            return DueSummary(emptyList(), emptyList(), 0.0)
        }

        val paymentsRoot = try {
            JSONObject(paymentsJson)
        } catch (_: Exception) {
            JSONObject()
        }

        val monthKey = String.format(Locale.US, "%04d-%02d", year, monthZeroBased + 1)
        val monthPayments = paymentsRoot.optJSONObject(monthKey)

        val cal = Calendar.getInstance().apply {
            set(Calendar.YEAR, year)
            set(Calendar.MONTH, monthZeroBased)
            set(Calendar.DAY_OF_MONTH, 1)
        }
        val daysInMonth = cal.getActualMaximum(Calendar.DAY_OF_MONTH)

        val dueToday = mutableListOf<String>()
        val overdue = mutableListOf<String>()
        var total = 0.0

        for (i in 0 until expenses.length()) {
            val exp = expenses.optJSONObject(i) ?: continue
            val id = exp.optString("id", "")
            if (id.isEmpty()) continue

            if (!isActiveForMonth(exp, monthKey, monthZeroBased)) continue

            val isPaid = monthPayments?.optBoolean(id, false) == true
            if (isPaid) continue

            if (exp.isNull("dueDay")) continue
            val rawDueDay = exp.optInt("dueDay", -1)
            if (rawDueDay < 1 || rawDueDay > 31) continue

            val effectiveDay = min(rawDueDay, daysInMonth)
            val name = exp.optString("name", "Spesa")
            val cost = exp.optDouble("cost", 0.0)

            when {
                effectiveDay == dayOfMonth -> {
                    dueToday.add(String.format(Locale.ITALY, "%s (%.2f €)", name, cost))
                    total += cost
                }
                effectiveDay < dayOfMonth -> {
                    overdue.add(String.format(Locale.ITALY, "%s (%.2f €)", name, cost))
                    total += cost
                }
            }
        }

        return DueSummary(dueToday, overdue, total)
    }

    private fun isActiveForMonth(exp: JSONObject, monthKey: String, monthZeroBased: Int): Boolean {
        val isRecurring = exp.optBoolean("isRecurring", false)
        val createdMonth = exp.optString("createdMonth", "")

        if (!isRecurring) {
            return createdMonth == monthKey
        }

        val mode = exp.optString("recurringMode", "range")
        val startMonth = if (exp.isNull("startMonth")) "" else exp.optString("startMonth", "")
        val endMonth = if (exp.isNull("endMonth")) "" else exp.optString("endMonth", "")
        val noEndDate = exp.optBoolean("noEndDate", false)

        return when (mode) {
            "range" -> {
                val effectiveStart = startMonth.ifEmpty { createdMonth }
                val effectiveEnd = if (noEndDate) "" else endMonth
                if (effectiveStart.isNotEmpty() && monthKey < effectiveStart) return false
                if (effectiveEnd.isNotEmpty() && monthKey > effectiveEnd) return false
                true
            }
            "custom" -> {
                if (startMonth.isNotEmpty() && monthKey < startMonth) return false
                if (endMonth.isNotEmpty() && monthKey > endMonth) return false
                val customMonths = exp.optJSONArray("customMonths") ?: return false
                for (j in 0 until customMonths.length()) {
                    if (customMonths.optInt(j, -1) == monthZeroBased) return true
                }
                false
            }
            else -> createdMonth == monthKey
        }
    }
}
