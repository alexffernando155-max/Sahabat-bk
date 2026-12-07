package com.sahabatbk.app.data.model

enum class UserRole(val wireValue: String) {
    SISWA("siswa"),
    GURU_BK("guru_bk");

    companion object {
        fun fromWire(value: String?): UserRole =
            if (value == GURU_BK.wireValue) GURU_BK else SISWA
    }
}

data class SchoolInfo(
    val id: String = "sekolah_utama",
    val name: String = "",
    val level: String = "SMP/SMA",
    val city: String = "",
    val adminUid: String = ""
)

data class UserProfile(
    val uid: String = "",
    val displayName: String = "",
    val role: UserRole = UserRole.SISWA,
    val kelas: String = "",
    val schoolId: String = "sekolah_utama"
)

data class Counselor(
    val id: String = "",
    val name: String = "",
    val specialization: String = "",
    val room: String = "",
    val schoolId: String = "sekolah_utama",
    val ownerUid: String = ""
)

data class CounselorSlot(
    val id: String = "",
    val counselorId: String = "",
    val counselorName: String = "",
    val ownerUid: String = "",
    val dateStr: String = "",
    val timeRange: String = "",
    val isAvailable: Boolean = true
)

data class SavedRiasecResult(
    val id: String = "",
    val studentUid: String = "",
    val studentName: String = "",
    val studentClass: String = "",
    val scoreR: Int = 0,
    val scoreI: Int = 0,
    val scoreA: Int = 0,
    val scoreS: Int = 0,
    val scoreE: Int = 0,
    val scoreC: Int = 0,
    val dominantCode: String = "",
    val dominantCategory: String = "",
    val createdAtMillis: Long = System.currentTimeMillis()
)

data class CounselingRequest(
    val id: String = "",
    val studentUid: String = "",
    val studentName: String = "",
    val studentClass: String = "",
    val counselorId: String = "",
    val counselorName: String = "",
    val requestedDate: String = "",
    val requestedTime: String = "",
    val topic: String = "",
    val reason: String = "",
    val status: String = "menunggu", // menunggu, disetujui, ditolak, diusulkan
    val counselorNote: String = "",
    val proposedDate: String = "",
    val proposedTime: String = "",
    val createdAtMillis: Long = System.currentTimeMillis()
)

data class SickNotice(
    val id: String = "",
    val studentUid: String = "",
    val studentName: String = "",
    val studentClass: String = "",
    val absenceDate: String = "",
    val reason: String = "",
    val submittedByParent: Boolean = false,
    val parentName: String = "",
    val status: String = "menunggu", // menunggu, diterima
    val counselorNote: String = "",
    val confirmedByName: String = "",
    val createdAtMillis: Long = System.currentTimeMillis()
)

data class Announcement(
    val id: String = "",
    val title: String = "",
    val content: String = "",
    val category: String = "",
    val authorUid: String = "",
    val authorName: String = "",
    val createdAtMillis: Long = System.currentTimeMillis()
)

data class AppNotification(
    val id: String = "",
    val recipientUid: String = "",
    val title: String = "",
    val message: String = "",
    val type: String = "bimbingan",
    val relatedId: String = "",
    val isRead: Boolean = false,
    val createdAtMillis: Long = System.currentTimeMillis()
)
