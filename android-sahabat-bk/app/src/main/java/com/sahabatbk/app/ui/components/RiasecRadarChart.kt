package com.sahabatbk.app.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sahabatbk.app.domain.RiasecCode
import com.sahabatbk.app.domain.RiasecEngine
import com.sahabatbk.app.ui.theme.BrandBlue
import com.sahabatbk.app.ui.theme.BrandPurple
import com.sahabatbk.app.ui.theme.OutlineHairline
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

@Composable
fun RiasecRadarChart(
    scoresPercent: Map<RiasecCode, Int>,
    modifier: Modifier = Modifier
) {
    val ordered = RiasecCode.entries
    Column(
        modifier = modifier.fillMaxWidth(),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Canvas(modifier = Modifier.size(220.dp)) {
            val center = Offset(size.width / 2f, size.height / 2f)
            val maxRadius = size.minDimension * 0.42f

            listOf(0.25f, 0.5f, 0.75f, 1.0f).forEach { ring ->
                val ringPath = Path()
                ordered.forEachIndexed { idx, _ ->
                    val angle = (PI / 3.0) * idx - PI / 2.0
                    val r = maxRadius * ring
                    val x = center.x + (r * cos(angle)).toFloat()
                    val y = center.y + (r * sin(angle)).toFloat()
                    if (idx == 0) ringPath.moveTo(x, y) else ringPath.lineTo(x, y)
                }
                ringPath.close()
                drawPath(ringPath, color = OutlineHairline, style = Stroke(width = 2f))
            }

            ordered.forEachIndexed { idx, _ ->
                val angle = (PI / 3.0) * idx - PI / 2.0
                val x = center.x + (maxRadius * cos(angle)).toFloat()
                val y = center.y + (maxRadius * sin(angle)).toFloat()
                drawLine(OutlineHairline, start = center, end = Offset(x, y), strokeWidth = 2f)
            }

            val dataPath = Path()
            val points = ordered.mapIndexed { idx, code ->
                val pct = (scoresPercent[code] ?: 0).coerceAtLeast(8) / 100f
                val angle = (PI / 3.0) * idx - PI / 2.0
                val r = maxRadius * pct
                Offset(
                    center.x + (r * cos(angle)).toFloat(),
                    center.y + (r * sin(angle)).toFloat()
                )
            }
            points.forEachIndexed { idx, pt ->
                if (idx == 0) dataPath.moveTo(pt.x, pt.y) else dataPath.lineTo(pt.x, pt.y)
            }
            dataPath.close()

            drawPath(dataPath, color = BrandPurple.copy(alpha = 0.18f))
            drawPath(dataPath, color = BrandBlue, style = Stroke(width = 5f))
            points.forEach { pt ->
                drawCircle(color = BrandPurple, radius = 9f, center = pt)
                drawCircle(color = Color.White, radius = 4f, center = pt)
            }
        }

        Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            ordered.forEach { code ->
                val profile = RiasecEngine.profiles.getValue(code)
                val pct = scoresPercent[code] ?: 0
                Column(modifier = Modifier.fillMaxWidth()) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "${code.name} · ${profile.name} (${profile.indonesianLabel})",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Medium
                        )
                        Text(
                            text = "$pct%",
                            style = MaterialTheme.typography.bodyMedium,
                            fontWeight = FontWeight.Bold,
                            color = BrandBlue
                        )
                    }
                    LinearProgressIndicator(
                        progress = { (pct / 100f).coerceIn(0.03f, 1f) },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(top = 4.dp)
                            .height(8.dp),
                        color = BrandBlue,
                        trackColor = OutlineHairline
                    )
                }
            }
        }
    }
}
