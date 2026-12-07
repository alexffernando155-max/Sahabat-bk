package com.sahabatbk.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CompassCalibration
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.MedicalInformation
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import com.sahabatbk.app.data.model.Announcement
import com.sahabatbk.app.data.model.SavedRiasecResult
import com.sahabatbk.app.data.model.UserProfile
import com.sahabatbk.app.data.model.UserRole
import com.sahabatbk.app.domain.RiasecCalculationResult
import com.sahabatbk.app.domain.RiasecCode
import com.sahabatbk.app.domain.RiasecEngine
import com.sahabatbk.app.ui.components.RiasecRadarChart
import com.sahabatbk.app.ui.theme.BrandBlue
import com.sahabatbk.app.ui.theme.BrandBlueSoft
import com.sahabatbk.app.ui.theme.BrandPurple
import com.sahabatbk.app.ui.theme.BrandPurpleSoft
import com.sahabatbk.app.ui.theme.OutlineHairline

@Composable
fun LoginScreen(
    errorMessage: String?,
    isLoading: Boolean,
    onSignIn: (String, String) -> Unit,
    onRegisterStudent: (String, String, String, String) -> Unit
) {
    var isRegister by remember { mutableStateOf(false) }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var fullName by remember { mutableStateOf("") }
    var kelas by remember { mutableStateOf("") }
    var localError by remember { mutableStateOf<String?>(null) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "Sahabat BK",
            style = MaterialTheme.typography.headlineSmall,
            color = BrandBlue
        )
        Text(
            text = "Layanan Bimbingan & Konseling Siswa SMP dan SMA",
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.padding(top = 4.dp, bottom = 20.dp)
        )

        if (isRegister) {
            OutlinedTextField(
                value = fullName,
                onValueChange = { fullName = it },
                label = { Text("Nama Lengkap Siswa") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(10.dp))
            OutlinedTextField(
                value = kelas,
                onValueChange = { kelas = it },
                label = { Text("Kelas (contoh: IX-A)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(10.dp))
        }

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email Sekolah / Pribadi") },
            modifier = Modifier.fillMaxWidth()
        )
        Spacer(modifier = Modifier.height(10.dp))
        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Kata Sandi") },
            visualTransformation = PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth()
        )

        val shownError = localError ?: errorMessage
        if (!shownError.isNullOrBlank()) {
            Text(
                text = shownError,
                color = MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        Spacer(modifier = Modifier.height(16.dp))
        Button(
            onClick = {
                if (email.isBlank() || password.length < 6) {
                    localError = "Isi email valid dan kata sandi minimal 6 karakter."
                    return@Button
                }
                if (isRegister && (fullName.isBlank() || kelas.isBlank())) {
                    localError = "Nama lengkap dan kelas wajib diisi."
                    return@Button
                }
                localError = null
                if (isRegister) {
                    onRegisterStudent(email, password, fullName, kelas)
                } else {
                    onSignIn(email, password)
                }
            },
            enabled = !isLoading,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
        ) {
            Text(if (isRegister) "Daftar Akun Siswa" else "Masuk Sahabat BK")
        }

        TextButton(
            onClick = { isRegister = !isRegister },
            modifier = Modifier.align(Alignment.CenterHorizontally)
        ) {
            Text(
                if (isRegister) "Sudah punya akun? Masuk di sini"
                else "Siswa baru? Daftar akun di sini"
            )
        }
    }
}

@Composable
fun HomeScreen(
    user: UserProfile,
    schoolName: String,
    announcements: List<Announcement>,
    onNavigate: (String) -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, OutlineHairline),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp)) {
                    Text(
                        text = schoolName.ifBlank { "Sahabat BK · Sekolah Anda" },
                        style = MaterialTheme.typography.bodyMedium,
                        color = BrandPurple,
                        fontWeight = FontWeight.SemiBold
                    )
                    Text(
                        text = "Halo, ${user.displayName}",
                        style = MaterialTheme.typography.headlineSmall,
                        modifier = Modifier.padding(top = 4.dp)
                    )
                    Text(
                        text = if (user.role == UserRole.GURU_BK)
                            "Kelola jadwal bimbingan, pemberitahuan sakit, dan pengumuman siswa."
                        else
                            "Kenali potensi dirimu melalui tes RIASEC atau jadwalkan bimbingan dengan Guru BK.",
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(top = 6.dp)
                    )
                }
            }
        }

        item {
            Text("Menu Utama", style = MaterialTheme.typography.titleMedium)
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                MenuTile("Eksplorasi Minat", "Tes 18 pertanyaan RIASEC & rekomendasi karier", Icons.Default.CompassCalibration, BrandBlueSoft, BrandBlue) {
                    onNavigate("riasec_quiz")
                }
                MenuTile("Jadwal Bimbingan", "Ajukan atau kelola janji bimbingan Guru BK", Icons.Default.CalendarMonth, BrandPurpleSoft, BrandPurple) {
                    onNavigate("counseling")
                }
                MenuTile("Pemberitahuan Sakit", "Kirim izin sakit atau konfirmasi orang tua/wali", Icons.Default.MedicalInformation, BrandBlueSoft, BrandBlue) {
                    onNavigate("sick")
                }
                MenuTile("Riwayat Aktivitas", "Hasil tes minat, bimbingan, dan status izin", Icons.Default.History, BrandPurpleSoft, BrandPurple) {
                    onNavigate("history")
                }
                MenuTile("Profil & Sekolah", "Identitas pengguna dan pengaturan data sekolah", Icons.Default.Person, BrandBlueSoft, BrandBlue) {
                    onNavigate("profile")
                }
            }
        }

        item {
            Text(
                text = "Informasi & Pengumuman Guru BK",
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 8.dp)
            )
        }

        if (announcements.isEmpty()) {
            item {
                Text(
                    text = "Belum ada pengumuman dari Guru BK saat ini.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        } else {
            items(announcements, key = { it.id }) { ann ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, OutlineHairline),
                    shape = RoundedCornerShape(14.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(ann.category, color = BrandBlue, style = MaterialTheme.typography.bodyMedium, fontWeight = FontWeight.SemiBold)
                        Text(ann.title, style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 2.dp))
                        Text(ann.content, style = MaterialTheme.typography.bodyMedium, modifier = Modifier.padding(top = 4.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun MenuTile(
    title: String,
    subtitle: String,
    icon: ImageVector,
    bgTint: Color,
    iconTint: Color,
    onClick: () -> Unit
) {
    Surface(
        onClick = onClick,
        color = Color.White,
        shape = RoundedCornerShape(14.dp),
        border = BorderStroke(1.dp, OutlineHairline),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Surface(
                color = bgTint,
                shape = RoundedCornerShape(10.dp),
                modifier = Modifier.padding(2.dp)
            ) {
                Icon(icon, contentDescription = null, tint = iconTint, modifier = Modifier.padding(10.dp))
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(title, style = MaterialTheme.typography.titleMedium)
                Text(subtitle, style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}

@Composable
fun RiasecQuizScreen(
    onFinished: (RiasecCalculationResult) -> Unit,
    onBackHome: () -> Unit
) {
    var index by remember { mutableIntStateOf(0) }
    val answers = remember { mutableStateMapOf<Int, String>() }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val questions = RiasecEngine.questions
    val current = questions[index]
    val selectedId = answers[current.id]
    val progress = (index + 1).toFloat() / questions.size.toFloat()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("Tes Eksplorasi Minat", style = MaterialTheme.typography.titleMedium)
                Text(
                    text = "Pertanyaan ${index + 1} dari ${questions.size}",
                    color = BrandBlue,
                    fontWeight = FontWeight.Bold
                )
            }

            LinearProgressIndicator(
                progress = { progress },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(8.dp),
                color = BrandBlue,
                trackColor = OutlineHairline
            )

            Text(
                text = current.prompt,
                style = MaterialTheme.typography.headlineSmall,
                modifier = Modifier.padding(top = 8.dp)
            )

            current.options.forEach { option ->
                val isSelected = selectedId == option.id
                Surface(
                    onClick = {
                        answers[current.id] = option.id
                        errorMsg = null
                    },
                    color = if (isSelected) BrandBlueSoft else Color.White,
                    border = BorderStroke(1.5.dp, if (isSelected) BrandBlue else OutlineHairline),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = option.label,
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                        fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Normal,
                        modifier = Modifier.padding(14.dp)
                    )
                }
            }

            if (errorMsg != null) {
                Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
            }
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            OutlinedButton(
                onClick = {
                    errorMsg = null
                    if (index > 0) index-- else onBackHome()
                },
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
            ) {
                Text(if (index == 0) "Batal" else "Kembali")
            }

            Button(
                onClick = {
                    if (selectedId == null) {
                        errorMsg = "Pilih salah satu jawaban sebelum melanjutkan."
                        return@Button
                    }
                    if (index < questions.lastIndex) {
                        index++
                    } else {
                        onFinished(RiasecEngine.calculate(answers))
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = BrandBlue),
                modifier = Modifier
                    .weight(1f)
                    .height(48.dp)
            ) {
                Text(if (index == questions.lastIndex) "Lihat Hasil" else "Selanjutnya")
            }
        }
    }
}

@Composable
fun RiasecResultScreen(
    result: SavedRiasecResult,
    onRetake: () -> Unit,
    onBookCounseling: () -> Unit
) {
    val scores = mapOf(
        RiasecCode.R to result.scoreR,
        RiasecCode.I to result.scoreI,
        RiasecCode.A to result.scoreA,
        RiasecCode.S to result.scoreS,
        RiasecCode.E to result.scoreE,
        RiasecCode.C to result.scoreC
    )
    val dominantCode = RiasecCode.entries.maxBy { scores.getValue(it) }
    val profile = RiasecEngine.profiles.getValue(dominantCode)

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Text(
                text = "Kategori Minat Tertinggi: ${profile.name} (${profile.indonesianLabel})",
                style = MaterialTheme.typography.headlineSmall
            )
            Text(
                text = "Kode Profil: ${result.dominantCode} · ${profile.shortDesc}",
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.padding(top = 4.dp)
            )
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, OutlineHairline)
            ) {
                RiasecRadarChart(scoresPercent = scores, modifier = Modifier.padding(16.dp))
            }
        }

        item {
            SectionBulletsCard("Karakteristik Dominan", profile.characteristics)
        }
        item {
            SectionBulletsCard("Contoh Kegiatan yang Sesuai", profile.activities)
        }
        item {
            SectionBulletsCard("Rekomendasi Bidang Pendidikan", profile.educationRecommendations)
        }
        item {
            SectionBulletsCard("Rekomendasi Bidang Karier", profile.careerRecommendations)
        }
        item {
            SectionBulletsCard("Saran Pengembangan Minat", profile.developmentTips)
        }

        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = BrandPurpleSoft),
                border = BorderStroke(1.dp, BrandPurple.copy(alpha = 0.25f))
            ) {
                Text(
                    text = RiasecEngine.DISCLAIMER,
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(14.dp)
                )
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedButton(
                    onClick = onRetake,
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                ) {
                    Text("Ulangi Tes")
                }
                Button(
                    onClick = onBookCounseling,
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                ) {
                    Text("Konsultasi Guru BK")
                }
            }
        }
    }
}

@Composable
private fun SectionBulletsCard(title: String, items: List<String>) {
    Card(
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, OutlineHairline),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            items.forEach { item ->
                Text("• $item", style = MaterialTheme.typography.bodyMedium)
            }
        }
    }
}
