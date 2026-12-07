package com.sahabatbk.app

import com.sahabatbk.app.domain.RiasecCode
import com.sahabatbk.app.domain.RiasecEngine
import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test

class RiasecEngineTest {

    @Test
    fun riasecQuestionsHave18ItemsAnd4OptionsEach() {
        assertEquals(18, RiasecEngine.questions.size)
        RiasecEngine.questions.forEach { q ->
            assertEquals(4, q.options.size)
        }
    }

    @Test
    fun riasecCategoriesAreBalanced12TimesEach() {
        val counts = mutableMapOf<RiasecCode, Int>()
        RiasecCode.entries.forEach { counts[it] = 0 }
        RiasecEngine.questions.forEach { q ->
            q.options.forEach { opt ->
                counts[opt.primaryCode] = counts.getValue(opt.primaryCode) + 1
            }
        }
        RiasecCode.entries.forEach { code ->
            assertEquals(12, counts.getValue(code))
        }
    }

    @Test
    fun calculateReturnsDominantSocialWhenSocialOptionsSelected() {
        val answers = mutableMapOf<Int, String>()
        RiasecEngine.questions.forEach { q ->
            val social = q.options.firstOrNull { it.primaryCode == RiasecCode.S }
            answers[q.id] = (social ?: q.options.first()).id
        }
        val result = RiasecEngine.calculate(answers)
        assertEquals(RiasecCode.S, result.dominantCategory.code)
        assertEquals(100, result.scoresPercent.getValue(RiasecCode.S))
    }

    @Test
    fun calculateRejectsIncompleteAnswers() {
        assertThrows(IllegalArgumentException::class.java) {
            RiasecEngine.calculate(mapOf(1 to "1a"))
        }
    }
}
