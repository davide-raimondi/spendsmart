package com.example.spendsmart

import org.junit.Assert.assertEquals
import org.junit.Test

class DueReminderEvaluatorTest {

    @Test
    fun evaluate_identifiesDueTodayAndOverdueAndIgnoresPaid() {
        val expensesJson = """
            [
              {"id":"1","name":"Affitto","cost":650.0,"dueDay":15,"isRecurring":true,"recurringMode":"range","startMonth":"2026-01","noEndDate":true,"createdMonth":"2026-01"},
              {"id":"2","name":"Luce","cost":80.0,"dueDay":10,"isRecurring":false,"createdMonth":"2026-12"},
              {"id":"3","name":"Netflix","cost":15.99,"dueDay":5,"isRecurring":true,"recurringMode":"range","startMonth":"2026-01","noEndDate":true,"createdMonth":"2026-01"},
              {"id":"4","name":"Palestra","cost":40.0,"dueDay":20,"isRecurring":true,"recurringMode":"range","startMonth":"2026-01","noEndDate":true,"createdMonth":"2026-01"}
            ]
        """.trimIndent()

        // Netflix (id 3) is already paid in 2026-12
        val paymentsJson = """{"2026-12":{"3":true}}"""

        val result = DueReminderEvaluator.evaluate(
            expensesJson = expensesJson,
            paymentsJson = paymentsJson,
            year = 2026,
            monthZeroBased = 11, // December
            dayOfMonth = 15
        )

        assertEquals(1, result.dueTodayNames.size)
        assertEquals(1, result.overdueNames.size)
        assertEquals(730.0, result.totalAmount, 0.01)
    }

    @Test
    fun evaluate_clampsDueDayInShortMonth() {
        val expensesJson = """
            [
              {"id":"1","name":"Bolletta","cost":50.0,"dueDay":31,"isRecurring":false,"createdMonth":"2026-02"}
            ]
        """.trimIndent()

        val result = DueReminderEvaluator.evaluate(
            expensesJson = expensesJson,
            paymentsJson = "{}",
            year = 2026,
            monthZeroBased = 1, // February 2026 (28 days)
            dayOfMonth = 28
        )

        assertEquals(1, result.dueTodayNames.size)
        assertEquals(0, result.overdueNames.size)
        assertEquals(50.0, result.totalAmount, 0.01)
    }
}
