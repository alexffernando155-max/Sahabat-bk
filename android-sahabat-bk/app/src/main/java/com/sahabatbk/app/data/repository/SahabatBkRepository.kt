package com.sahabatbk.app.data.repository

import com.google.firebase.Timestamp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.FirebaseFirestoreSettings
import com.google.firebase.firestore.PersistentCacheSettings
import com.google.firebase.firestore.Query
import com.google.firebase.messaging.FirebaseMessaging
import com.sahabatbk.app.data.model.Announcement
import com.sahabatbk.app.data.model.AppNotification
import com.sahabatbk.app.data.model.CounselingRequest
import com.sahabatbk.app.data.model.Counselor
import com.sahabatbk.app.data.model.CounselorSlot
import com.sahabatbk.app.data.model.SavedRiasecResult
import com.sahabatbk.app.data.model.SchoolInfo
import com.sahabatbk.app.data.model.SickNotice
import com.sahabatbk.app.data.model.UserProfile
import com.sahabatbk.app.data.model.UserRole
import com.sahabatbk.app.domain.RiasecCalculationResult
import com.sahabatbk.app.domain.RiasecCode
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.tasks.await
import java.util.UUID

class SahabatBkRepository(
    private val auth: FirebaseAuth = FirebaseAuth.getInstance(),
    private val firestore: FirebaseFirestore = FirebaseFirestore.getInstance().apply {
        firestoreSettings = FirebaseFirestoreSettings.Builder()
            .setLocalCacheSettings(PersistentCacheSettings.newBuilder().build())
            .build()
    }
) {
    fun currentUid(): String? = auth.currentUser?.uid

    suspend fun signInWithEmail(email: String, password: String): UserProfile {
        val result = auth.signInWithEmailAndPassword(email.trim(), password).await()
        val uid = result.user?.uid ?: error("Autentikasi gagal.")
        return ensureUserProfile(uid, result.user?.displayName ?: "Pengguna Sahabat BK", "IX-A")
    }

    suspend fun registerStudent(email: String, password: String, fullName: String, kelas: String): UserProfile {
        val result = auth.createUserWithEmailAndPassword(email.trim(), password).await()
        val uid = result.user?.uid ?: error("Pendaftaran gagal.")
        return ensureUserProfile(uid, fullName.trim(), kelas.trim())
    }

    fun signOut() {
        auth.signOut()
    }

    suspend fun subscribeFcmTopic(role: UserRole) {
        val messaging = FirebaseMessaging.getInstance()
        if (role == UserRole.SISWA) {
            messaging.subscribeToTopic("pengumuman_siswa").await()
        } else {
            messaging.subscribeToTopic("layanan_guru_bk").await()
        }
    }

    private suspend fun ensureUserProfile(uid: String, defaultName: String, defaultClass: String): UserProfile {
        val docRef = firestore.collection("users").document(uid)
        val snap = docRef.get().await()
        if (snap.exists()) {
            return UserProfile(
                uid = uid,
                displayName = snap.getString("displayName") ?: defaultName,
                role = UserRole.fromWire(snap.getString("role")),
                kelas = snap.getString("kelas") ?: defaultClass,
                schoolId = snap.getString("schoolId") ?: "sekolah_utama"
            )
        }
        val payload = hashMapOf(
            "uid" to uid,
            "displayName" to defaultName,
            "role" to UserRole.SISWA.wireValue,
            "kelas" to defaultClass,
            "schoolId" to "sekolah_utama",
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        docRef.set(payload).await()
        return UserProfile(uid = uid, displayName = defaultName, role = UserRole.SISWA, kelas = defaultClass)
    }

    fun observeAnnouncements(): Flow<List<Announcement>> = callbackFlow {
        val reg = firestore.collection("announcements")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(20)
            .addSnapshotListener { snap, err ->
                if (err != null) return@addSnapshotListener
                val items = snap?.documents?.map { d ->
                    Announcement(
                        id = d.id,
                        title = d.getString("title").orEmpty(),
                        content = d.getString("content").orEmpty(),
                        category = d.getString("category").orEmpty(),
                        authorUid = d.getString("authorUid").orEmpty(),
                        authorName = d.getString("authorName").orEmpty(),
                        createdAtMillis = (d.get("createdAt") as? Timestamp)?.toDate()?.time ?: System.currentTimeMillis()
                    )
                }.orEmpty()
                trySend(items)
            }
        awaitClose { reg.remove() }
    }

    fun observeCounselors(): Flow<List<Counselor>> = callbackFlow {
        val reg = firestore.collection("counselors").limit(30)
            .addSnapshotListener { snap, err ->
                if (err != null) return@addSnapshotListener
                val list = snap?.documents?.map { d ->
                    Counselor(
                        id = d.id,
                        name = d.getString("name").orEmpty(),
                        specialization = d.getString("specialization").orEmpty(),
                        room = d.getString("room").orEmpty(),
                        schoolId = d.getString("schoolId").orEmpty(),
                        ownerUid = d.getString("ownerUid").orEmpty()
                    )
                }.orEmpty()
                trySend(list)
            }
        awaitClose { reg.remove() }
    }

    fun observeSlots(): Flow<List<CounselorSlot>> = callbackFlow {
        val reg = firestore.collection("counselor_slots").limit(50)
            .addSnapshotListener { snap, err ->
                if (err != null) return@addSnapshotListener
                val list = snap?.documents?.map { d ->
                    CounselorSlot(
                        id = d.id,
                        counselorId = d.getString("counselorId").orEmpty(),
                        counselorName = d.getString("counselorName").orEmpty(),
                        ownerUid = d.getString("ownerUid").orEmpty(),
                        dateStr = d.getString("dateStr").orEmpty(),
                        timeRange = d.getString("timeRange").orEmpty(),
                        isAvailable = d.getBoolean("isAvailable") ?: true
                    )
                }.orEmpty()
                trySend(list)
            }
        awaitClose { reg.remove() }
    }

    fun observeRiasecResults(user: UserProfile): Flow<List<SavedRiasecResult>> = callbackFlow {
        val base = firestore.collection("riasec_results")
        val q = if (user.role == UserRole.GURU_BK) {
            base.orderBy("createdAt", Query.Direction.DESCENDING).limit(50)
        } else {
            base.whereEqualTo("studentUid", user.uid)
                .orderBy("createdAt", Query.Direction.DESCENDING).limit(30)
        }
        val reg = q.addSnapshotListener { snap, err ->
            if (err != null) return@addSnapshotListener
            val list = snap?.documents?.map { d ->
                SavedRiasecResult(
                    id = d.id,
                    studentUid = d.getString("studentUid").orEmpty(),
                    studentName = d.getString("studentName").orEmpty(),
                    studentClass = d.getString("studentClass").orEmpty(),
                    scoreR = (d.getLong("scoreR") ?: 0L).toInt(),
                    scoreI = (d.getLong("scoreI") ?: 0L).toInt(),
                    scoreA = (d.getLong("scoreA") ?: 0L).toInt(),
                    scoreS = (d.getLong("scoreS") ?: 0L).toInt(),
                    scoreE = (d.getLong("scoreE") ?: 0L).toInt(),
                    scoreC = (d.getLong("scoreC") ?: 0L).toInt(),
                    dominantCode = d.getString("dominantCode").orEmpty(),
                    dominantCategory = d.getString("dominantCategory").orEmpty(),
                    createdAtMillis = (d.get("createdAt") as? Timestamp)?.toDate()?.time ?: System.currentTimeMillis()
                )
            }.orEmpty()
            trySend(list)
        }
        awaitClose { reg.remove() }
    }

    fun observeCounselingRequests(user: UserProfile): Flow<List<CounselingRequest>> = callbackFlow {
        val base = firestore.collection("counseling_requests")
        val q = if (user.role == UserRole.GURU_BK) {
            base.orderBy("createdAt", Query.Direction.DESCENDING).limit(50)
        } else {
            base.whereEqualTo("studentUid", user.uid)
                .orderBy("createdAt", Query.Direction.DESCENDING).limit(30)
        }
        val reg = q.addSnapshotListener { snap, err ->
            if (err != null) return@addSnapshotListener
            val list = snap?.documents?.map { d ->
                CounselingRequest(
                    id = d.id,
                    studentUid = d.getString("studentUid").orEmpty(),
                    studentName = d.getString("studentName").orEmpty(),
                    studentClass = d.getString("studentClass").orEmpty(),
                    counselorId = d.getString("counselorId").orEmpty(),
                    counselorName = d.getString("counselorName").orEmpty(),
                    requestedDate = d.getString("requestedDate").orEmpty(),
                    requestedTime = d.getString("requestedTime").orEmpty(),
                    topic = d.getString("topic").orEmpty(),
                    reason = d.getString("reason").orEmpty(),
                    status = d.getString("status") ?: "menunggu",
                    counselorNote = d.getString("counselorNote").orEmpty(),
                    proposedDate = d.getString("proposedDate").orEmpty(),
                    proposedTime = d.getString("proposedTime").orEmpty(),
                    createdAtMillis = (d.get("createdAt") as? Timestamp)?.toDate()?.time ?: System.currentTimeMillis()
                )
            }.orEmpty()
            trySend(list)
        }
        awaitClose { reg.remove() }
    }

    fun observeSickNotices(user: UserProfile): Flow<List<SickNotice>> = callbackFlow {
        val base = firestore.collection("sick_notices")
        val q = if (user.role == UserRole.GURU_BK) {
            base.orderBy("createdAt", Query.Direction.DESCENDING).limit(50)
        } else {
            base.whereEqualTo("studentUid", user.uid)
                .orderBy("createdAt", Query.Direction.DESCENDING).limit(30)
        }
        val reg = q.addSnapshotListener { snap, err ->
            if (err != null) return@addSnapshotListener
            val list = snap?.documents?.map { d ->
                SickNotice(
                    id = d.id,
                    studentUid = d.getString("studentUid").orEmpty(),
                    studentName = d.getString("studentName").orEmpty(),
                    studentClass = d.getString("studentClass").orEmpty(),
                    absenceDate = d.getString("absenceDate").orEmpty(),
                    reason = d.getString("reason").orEmpty(),
                    submittedByParent = d.getBoolean("submittedByParent") ?: false,
                    parentName = d.getString("parentName").orEmpty(),
                    status = d.getString("status") ?: "menunggu",
                    counselorNote = d.getString("counselorNote").orEmpty(),
                    confirmedByName = d.getString("confirmedByName").orEmpty(),
                    createdAtMillis = (d.get("createdAt") as? Timestamp)?.toDate()?.time ?: System.currentTimeMillis()
                )
            }.orEmpty()
            trySend(list)
        }
        awaitClose { reg.remove() }
    }

    fun observeNotifications(uid: String): Flow<List<AppNotification>> = callbackFlow {
        val reg = firestore.collection("notifications")
            .whereEqualTo("recipientUid", uid)
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .limit(30)
            .addSnapshotListener { snap, err ->
                if (err != null) return@addSnapshotListener
                val list = snap?.documents?.map { d ->
                    AppNotification(
                        id = d.id,
                        recipientUid = d.getString("recipientUid").orEmpty(),
                        title = d.getString("title").orEmpty(),
                        message = d.getString("message").orEmpty(),
                        type = d.getString("type") ?: "bimbingan",
                        relatedId = d.getString("relatedId").orEmpty(),
                        isRead = d.getBoolean("isRead") ?: false,
                        createdAtMillis = (d.get("createdAt") as? Timestamp)?.toDate()?.time ?: System.currentTimeMillis()
                    )
                }.orEmpty()
                trySend(list)
            }
        awaitClose { reg.remove() }
    }

    suspend fun saveRiasecResult(user: UserProfile, calc: RiasecCalculationResult): SavedRiasecResult {
        val id = "riasec_${UUID.randomUUID().toString().replace("-", "").take(12)}"
        val data = hashMapOf(
            "studentUid" to user.uid,
            "studentName" to user.displayName,
            "studentClass" to user.kelas,
            "scoreR" to calc.scoresPercent.getValue(RiasecCode.R),
            "scoreI" to calc.scoresPercent.getValue(RiasecCode.I),
            "scoreA" to calc.scoresPercent.getValue(RiasecCode.A),
            "scoreS" to calc.scoresPercent.getValue(RiasecCode.S),
            "scoreE" to calc.scoresPercent.getValue(RiasecCode.E),
            "scoreC" to calc.scoresPercent.getValue(RiasecCode.C),
            "dominantCode" to calc.dominantCode,
            "dominantCategory" to calc.dominantCategory.name,
            "createdAt" to FieldValue.serverTimestamp()
        )
        firestore.collection("riasec_results").document(id).set(data).await()
        return SavedRiasecResult(
            id = id,
            studentUid = user.uid,
            studentName = user.displayName,
            studentClass = user.kelas,
            scoreR = calc.scoresPercent.getValue(RiasecCode.R),
            scoreI = calc.scoresPercent.getValue(RiasecCode.I),
            scoreA = calc.scoresPercent.getValue(RiasecCode.A),
            scoreS = calc.scoresPercent.getValue(RiasecCode.S),
            scoreE = calc.scoresPercent.getValue(RiasecCode.E),
            scoreC = calc.scoresPercent.getValue(RiasecCode.C),
            dominantCode = calc.dominantCode,
            dominantCategory = calc.dominantCategory.name
        )
    }

    suspend fun submitCounselingRequest(
        user: UserProfile,
        counselor: Counselor,
        dateStr: String,
        timeStr: String,
        topic: String,
        reason: String
    ) {
        val id = "bimb_${UUID.randomUUID().toString().replace("-", "").take(12)}"
        val payload = hashMapOf(
            "studentUid" to user.uid,
            "studentName" to user.displayName,
            "studentClass" to user.kelas,
            "counselorId" to counselor.id,
            "counselorName" to counselor.name,
            "requestedDate" to dateStr,
            "requestedTime" to timeStr,
            "topic" to topic,
            "reason" to reason.trim(),
            "status" to "menunggu",
            "counselorNote" to "",
            "proposedDate" to "",
            "proposedTime" to "",
            "createdAt" to FieldValue.serverTimestamp(),
            "updatedAt" to FieldValue.serverTimestamp()
        )
        firestore.collection("counseling_requests").document(id).set(payload).await()
    }

    suspend fun respondCounselingRequest(
        guru: UserProfile,
        request: CounselingRequest,
        action: String,
        note: String,
        proposedDate: String = "",
        proposedTime: String = ""
    ) {
        require(guru.role == UserRole.GURU_BK) { "Akses ditolak: hanya Guru BK yang berwenang." }
        firestore.collection("counseling_requests").document(request.id).update(
            mapOf(
                "status" to action,
                "counselorNote" to note.trim(),
                "proposedDate" to proposedDate,
                "proposedTime" to proposedTime,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()

        val notifId = "notif_${UUID.randomUUID().toString().replace("-", "").take(12)}"
        val title = when (action) {
            "disetujui" -> "Jadwal Bimbingan Disetujui"
            "ditolak" -> "Jadwal Bimbingan Ditolak"
            else -> "Usulan Jadwal Baru dari Guru BK"
        }
        firestore.collection("notifications").document(notifId).set(
            mapOf(
                "recipientUid" to request.studentUid,
                "title" to title,
                "message" to note.ifBlank { "Status jadwal bimbingan diperbarui: $action." },
                "type" to "bimbingan",
                "relatedId" to request.id,
                "isRead" to false,
                "createdAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun submitSickNotice(
        user: UserProfile,
        studentName: String,
        studentClass: String,
        absenceDate: String,
        reason: String,
        submittedByParent: Boolean,
        parentName: String
    ) {
        val id = "sakit_${UUID.randomUUID().toString().replace("-", "").take(12)}"
        firestore.collection("sick_notices").document(id).set(
            mapOf(
                "studentUid" to user.uid,
                "studentName" to studentName.trim(),
                "studentClass" to studentClass.trim(),
                "absenceDate" to absenceDate,
                "reason" to reason.trim(),
                "submittedByParent" to submittedByParent,
                "parentName" to if (submittedByParent) parentName.trim() else "",
                "status" to "menunggu",
                "counselorNote" to "",
                "confirmedByName" to "",
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun confirmSickNotice(guru: UserProfile, notice: SickNotice, note: String) {
        require(guru.role == UserRole.GURU_BK) { "Akses ditolak: hanya Guru BK yang berwenang." }
        val finalNote = note.ifBlank { "Pemberitahuan sakit telah diterima Guru BK. Semoga lekas pulih." }
        firestore.collection("sick_notices").document(notice.id).update(
            mapOf(
                "status" to "diterima",
                "counselorNote" to finalNote,
                "confirmedByName" to guru.displayName,
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }

    suspend fun saveSchoolInfo(guru: UserProfile, info: SchoolInfo) {
        require(guru.role == UserRole.GURU_BK) { "Hanya Guru BK yang berwenang mengatur sekolah." }
        firestore.collection("schools").document(info.id).set(
            mapOf(
                "name" to info.name.trim(),
                "level" to info.level,
                "city" to info.city.trim(),
                "adminUid" to guru.uid,
                "createdAt" to FieldValue.serverTimestamp(),
                "updatedAt" to FieldValue.serverTimestamp()
            )
        ).await()
    }
}
