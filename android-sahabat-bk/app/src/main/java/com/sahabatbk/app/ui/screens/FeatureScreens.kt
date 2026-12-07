package com.sahabatbk.app.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.sahabatbk.app.data.model.CounselingRequest
import com.sahabatbk.app.data.model.Counselor
import com.sahabatbk.app.data.model.CounselorSlot
import com.sahabatbk.app.data.model.SavedRiasecResult
import com.sahabatbk.app.data.model.SchoolInfo
import com.sahabatbk.app.data.model.SickNotice
import com.sahabatbk.app.data.model.UserProfile
import com.sahabatbk.app.data.model.UserRole
import com.sahabatbk.app.ui.theme.BrandBlue
import com.sahabatbk.app.ui.theme.BrandBlueSoft
import com.sahabatbk.app.ui.theme.BrandPurple
import com.sahabatbk.app.ui.theme.OutlineHairline

@Composable
fun CounselingScreen(
    user: UserProfile,
    counselors: List<Counselor>,
    slots: List<CounselorSlot>,
    requests: List<CounselingRequest>,
    onSubmitRequest: (Counselor, String, String, String, String) -> Unit,
    onRespondRequest: (CounselingRequest, String, String, String, String) -> Unit
) {
    var selectedCounselorId by remember(counselors) { mutableStateOf(counselors.firstOrNull()?.id.orEmpty()) }
    var dateStr by remember { mutableStateOf("2026-12-10") }
    var timeStr by remember { mutableStateOf("09:00 - 09:45") }
    var topic by remember { mutableStateOf("Konsultasi Minat & Jurusan") }
    var reason by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (user.role == UserRole.SISWA) {
            item {
                Text("Ajukan Jadwal Bimbingan", style = MaterialTheme.typography.headlineSmall)
                if (counselors.isEmpty()) {
                    Text(
                        "Belum ada Guru BK terdaftar. Hubungi pihak sekolah untuk mengisi data Guru BK.",
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(top = 6.dp)
                    )
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 8.dp)) {
                        counselors.forEach { c ->
                            val selected = selectedCounselorId == c.id
                            Surface(
                                onClick = { selectedCounselorId = c.id },
                                color = if (selected) BrandBlueSoft else Color.White,
                                border = BorderStroke(1.dp, if (selected) BrandBlue else OutlineHairline),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text(c.name, fontWeight = FontWeight.Bold)
                                    Text("${c.specialization} · ${c.room}", style = MaterialTheme.typography.bodyMedium)
                                }
                            }
                        }

                        val availableSlots = slots.filter { it.counselorId == selectedCounselorId && it.isAvailable }
                        if (availableSlots.isNotEmpty()) {
                            Text("Jadwal Tersedia:", fontWeight = FontWeight.SemiBold)
                            availableSlots.forEach { slot ->
                                OutlinedButton(
                                    onClick = {
                                        dateStr = slot.dateStr
                                        timeStr = slot.timeRange
                                    },
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text("${slot.dateStr} · ${slot.timeRange}")
                                }
                            }
                        }

                        OutlinedTextField(value = dateStr, onValueChange = { dateStr = it }, label = { Text("Tanggal (YYYY-MM-DD)") }, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = timeStr, onValueChange = { timeStr = it }, label = { Text("Jam Bimbingan") }, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = topic, onValueChange = { topic = it }, label = { Text("Topik Bimbingan") }, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = reason, onValueChange = { reason = it }, label = { Text("Alasan Ingin Bimbingan") }, modifier = Modifier.fillMaxWidth())

                        if (errorMsg != null) {
                            Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
                        }

                        Button(
                            onClick = {
                                val chosen = counselors.firstOrNull { it.id == selectedCounselorId }
                                if (chosen == null || reason.trim().length < 5) {
                                    errorMsg = "Pilih Guru BK dan isi alasan minimal 5 karakter."
                                    return@Button
                                }
                                errorMsg = null
                                onSubmitRequest(chosen, dateStr, timeStr, topic, reason)
                                reason = ""
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(48.dp)
                        ) {
                            Text("Kirim Permintaan Jadwal")
                        }
                    }
                }
            }
        } else {
            item {
                Text("Kelola Permintaan Bimbingan", style = MaterialTheme.typography.headlineSmall)
            }
        }

        item {
            Text("Daftar Permintaan (${requests.size})", style = MaterialTheme.typography.titleMedium)
        }

        items(requests, key = { it.id }) { req ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, OutlineHairline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(req.status.uppercase(), color = BrandPurple, fontWeight = FontWeight.Bold)
                    Text("${req.studentName} (${req.studentClass}) · ${req.topic}", style = MaterialTheme.typography.titleMedium)
                    Text("${req.requestedDate} (${req.requestedTime}) · ${req.counselorName}", style = MaterialTheme.typography.bodyMedium)
                    Text(req.reason, style = MaterialTheme.typography.bodyMedium)
                    if (user.role == UserRole.GURU_BK && req.status == "menunggu") {
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.padding(top = 6.dp)) {
                            Button(onClick = { onRespondRequest(req, "disetujui", "Disetujui Guru BK.", "", "") }) {
                                Text("Setujui")
                            }
                            OutlinedButton(onClick = { onRespondRequest(req, "ditolak", "Jadwal bentrok, silakan ajukan waktu lain.", "", "") }) {
                                Text("Tolak")
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun SickNoticeScreen(
    user: UserProfile,
    notices: List<SickNotice>,
    onSubmitNotice: (String, String, String, String, Boolean, String) -> Unit,
    onConfirmNotice: (SickNotice, String) -> Unit
) {
    var studentName by remember { mutableStateOf(user.displayName) }
    var studentClass by remember { mutableStateOf(user.kelas) }
    var absenceDate by remember { mutableStateOf("2026-12-08") }
    var reason by remember { mutableStateOf("") }
    var byParent by remember { mutableStateOf(false) }
    var parentName by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (user.role == UserRole.SISWA) {
            item {
                Text("Pemberitahuan Sakit", style = MaterialTheme.typography.headlineSmall)
                Text(
                    "Sampaikan izin ketidakhadiran secara ringkas tanpa informasi medis sensitif.",
                    style = MaterialTheme.typography.bodyMedium
                )
            }
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(value = studentName, onValueChange = { studentName = it }, label = { Text("Nama Siswa") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = studentClass, onValueChange = { studentClass = it }, label = { Text("Kelas") }, modifier = Modifier.fillMaxWidth())
                    OutlinedTextField(value = absenceDate, onValueChange = { absenceDate = it }, label = { Text("Tanggal Tidak Masuk (YYYY-MM-DD)") }, modifier = Modifier.fillMaxWidth())
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Checkbox(checked = byParent, onCheckedChange = { byParent = it })
                        Text("Disampaikan melalui Orang Tua / Wali")
                    }
                    if (byParent) {
                        OutlinedTextField(value = parentName, onValueChange = { parentName = it }, label = { Text("Nama Orang Tua / Wali") }, modifier = Modifier.fillMaxWidth())
                    }
                    OutlinedTextField(value = reason, onValueChange = { reason = it }, label = { Text("Keterangan Sakit") }, modifier = Modifier.fillMaxWidth())
                    if (errorMsg != null) {
                        Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
                    }
                    Button(
                        onClick = {
                            if (studentName.isBlank() || studentClass.isBlank() || reason.trim().length < 3 || (byParent && parentName.isBlank())) {
                                errorMsg = "Lengkapi nama, kelas, tanggal, dan keterangan dengan benar."
                                return@Button
                            }
                            errorMsg = null
                            onSubmitNotice(studentName, studentClass, absenceDate, reason, byParent, parentName)
                            reason = ""
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(48.dp)
                    ) {
                        Text("Kirim ke Guru BK")
                    }
                }
            }
        } else {
            item {
                Text("Pemberitahuan Sakit Siswa", style = MaterialTheme.typography.headlineSmall)
            }
        }

        items(notices, key = { it.id }) { item ->
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, OutlineHairline),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(if (item.status == "diterima") "DITERIMA GURU BK" else "MENUNGGU KONFIRMASI", color = BrandBlue, fontWeight = FontWeight.Bold)
                    Text("${item.studentName} (${item.studentClass}) · ${item.absenceDate}", style = MaterialTheme.typography.titleMedium)
                    Text(item.reason, style = MaterialTheme.typography.bodyMedium)
                    if (item.submittedByParent) {
                        Text("Melalui Orang Tua/Wali: ${item.parentName}", color = BrandPurple, style = MaterialTheme.typography.bodyMedium)
                    }
                    if (user.role == UserRole.GURU_BK && item.status == "menunggu") {
                        Button(
                            onClick = { onConfirmNotice(item, "Pemberitahuan diterima Guru BK.") },
                            modifier = Modifier.padding(top = 6.dp)
                        ) {
                            Text("Konfirmasi Diterima")
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun HistoryScreen(
    riasecResults: List<SavedRiasecResult>,
    requests: List<CounselingRequest>,
    notices: List<SickNotice>,
    onOpenResult: (SavedRiasecResult) -> Unit
) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item { Text("Riwayat Aktivitas", style = MaterialTheme.typography.headlineSmall) }
        item { Text("Tes Minat (${riasecResults.size})", style = MaterialTheme.typography.titleMedium) }
        items(riasecResults, key = { it.id }) { res ->
            Surface(
                onClick = { onOpenResult(res) },
                color = Color.White,
                border = BorderStroke(1.dp, OutlineHairline),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("Kode ${res.dominantCode} · ${res.dominantCategory}", fontWeight = FontWeight.Bold)
                    Text("${res.studentName} (${res.studentClass})", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        item { Text("Jadwal Bimbingan (${requests.size})", style = MaterialTheme.typography.titleMedium) }
        items(requests, key = { it.id }) { r ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), border = BorderStroke(1.dp, OutlineHairline), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("${r.topic} · ${r.status}", fontWeight = FontWeight.Bold)
                    Text("${r.requestedDate} (${r.requestedTime})", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
        item { Text("Pemberitahuan Sakit (${notices.size})", style = MaterialTheme.typography.titleMedium) }
        items(notices, key = { it.id }) { n ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), border = BorderStroke(1.dp, OutlineHairline), modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("${n.studentName} · ${n.status}", fontWeight = FontWeight.Bold)
                    Text("${n.absenceDate} · ${n.reason}", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}

@Composable
fun ProfileSchoolScreen(
    user: UserProfile,
    school: SchoolInfo?,
    onSaveSchool: (SchoolInfo) -> Unit,
    onSignOut: () -> Unit
) {
    var schoolName by remember(school) { mutableStateOf(school?.name.orEmpty()) }
    var level by remember(school) { mutableStateOf(school?.level ?: "SMP/SMA") }
    var city by remember(school) { mutableStateOf(school?.city.orEmpty()) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Profil Akun", style = MaterialTheme.typography.headlineSmall)
        Text("${user.displayName} · ${if (user.role == UserRole.GURU_BK) "Guru BK" else "Siswa (${user.kelas})"}")

        if (user.role == UserRole.GURU_BK) {
            Text("Konfigurasi Data Sekolah Sendiri", style = MaterialTheme.typography.titleMedium, modifier = Modifier.padding(top = 8.dp))
            OutlinedTextField(value = schoolName, onValueChange = { schoolName = it }, label = { Text("Nama Sekolah") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = level, onValueChange = { level = it }, label = { Text("Jenjang (SMP/SMA)") }, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = city, onValueChange = { city = it }, label = { Text("Kota / Kabupaten") }, modifier = Modifier.fillMaxWidth())
            Button(
                onClick = {
                    if (schoolName.isNotBlank()) {
                        onSaveSchool(SchoolInfo(id = school?.id ?: "sekolah_utama", name = schoolName, level = level, city = city, adminUid = user.uid))
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Simpan Data Sekolah")
            }
        } else {
            Text("Pengaturan data sekolah hanya dapat diakses oleh akun Guru BK.", style = MaterialTheme.typography.bodyMedium)
        }

        OutlinedButton(
            onClick = onSignOut,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
        ) {
            Text("Keluar Akun")
        }
    }
}
