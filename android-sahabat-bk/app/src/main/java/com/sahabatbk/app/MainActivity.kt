package com.sahabatbk.app

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CompassCalibration
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MedicalInformation
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.sahabatbk.app.data.model.SavedRiasecResult
import com.sahabatbk.app.data.model.UserProfile
import com.sahabatbk.app.data.repository.SahabatBkRepository
import com.sahabatbk.app.ui.screens.CounselingScreen
import com.sahabatbk.app.ui.screens.HistoryScreen
import com.sahabatbk.app.ui.screens.HomeScreen
import com.sahabatbk.app.ui.screens.LoginScreen
import com.sahabatbk.app.ui.screens.ProfileSchoolScreen
import com.sahabatbk.app.ui.screens.RiasecQuizScreen
import com.sahabatbk.app.ui.screens.RiasecResultScreen
import com.sahabatbk.app.ui.screens.SickNoticeScreen
import com.sahabatbk.app.ui.theme.SahabatBkTheme
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            SahabatBkTheme {
                SahabatBkRoot()
            }
        }
    }
}

@Composable
private fun SahabatBkRoot() {
    val repo = remember { SahabatBkRepository() }
    val scope = rememberCoroutineScope()
    val isOnline by rememberNetworkOnlineState()

    var currentUser by remember { mutableStateOf<UserProfile?>(null) }
    var authError by remember { mutableStateOf<String?>(null) }
    var authLoading by remember { mutableStateOf(false) }

    if (currentUser == null) {
        LoginScreen(
            errorMessage = authError,
            isLoading = authLoading,
            onSignIn = { email, pass ->
                scope.launch {
                    authLoading = true
                    authError = null
                    runCatching { repo.signInWithEmail(email, pass) }
                        .onSuccess { profile ->
                            currentUser = profile
                            runCatching { repo.subscribeFcmTopic(profile.role) }
                        }
                        .onFailure { authError = it.localizedMessage ?: "Gagal masuk." }
                    authLoading = false
                }
            },
            onRegisterStudent = { email, pass, name, kelas ->
                scope.launch {
                    authLoading = true
                    authError = null
                    runCatching { repo.registerStudent(email, pass, name, kelas) }
                        .onSuccess { profile ->
                            currentUser = profile
                            runCatching { repo.subscribeFcmTopic(profile.role) }
                        }
                        .onFailure { authError = it.localizedMessage ?: "Gagal mendaftar." }
                    authLoading = false
                }
            }
        )
        return
    }

    val user = currentUser!!
    val navController = rememberNavController()
    val backStack by navController.currentBackStackEntryAsState()
    val currentRoute = backStack?.destination?.route ?: "home"

    val announcements by repo.observeAnnouncements().collectAsState(initial = emptyList())
    val counselors by repo.observeCounselors().collectAsState(initial = emptyList())
    val slots by repo.observeSlots().collectAsState(initial = emptyList())
    val riasecResults by repo.observeRiasecResults(user).collectAsState(initial = emptyList())
    val requests by repo.observeCounselingRequests(user).collectAsState(initial = emptyList())
    val sickNotices by repo.observeSickNotices(user).collectAsState(initial = emptyList())

    var activeResult by remember { mutableStateOf<SavedRiasecResult?>(null) }

    LaunchedEffect(riasecResults) {
        if (activeResult == null && riasecResults.isNotEmpty()) {
            activeResult = riasecResults.first()
        }
    }

    Scaffold(
        bottomBar = {
            NavigationBar(containerColor = Color.White) {
                NavigationBarItem(
                    selected = currentRoute == "home",
                    onClick = { navController.navigate("home") { launchSingleTop = true } },
                    icon = { Icon(Icons.Default.Home, contentDescription = null) },
                    label = { Text("Beranda") }
                )
                NavigationBarItem(
                    selected = currentRoute.startsWith("riasec"),
                    onClick = { navController.navigate("riasec_quiz") { launchSingleTop = true } },
                    icon = { Icon(Icons.Default.CompassCalibration, contentDescription = null) },
                    label = { Text("Minat") }
                )
                NavigationBarItem(
                    selected = currentRoute == "counseling",
                    onClick = { navController.navigate("counseling") { launchSingleTop = true } },
                    icon = { Icon(Icons.Default.CalendarMonth, contentDescription = null) },
                    label = { Text("Bimbingan") }
                )
                NavigationBarItem(
                    selected = currentRoute == "sick",
                    onClick = { navController.navigate("sick") { launchSingleTop = true } },
                    icon = { Icon(Icons.Default.MedicalInformation, contentDescription = null) },
                    label = { Text("Sakit") }
                )
                NavigationBarItem(
                    selected = currentRoute == "history",
                    onClick = { navController.navigate("history") { launchSingleTop = true } },
                    icon = { Icon(Icons.Default.History, contentDescription = null) },
                    label = { Text("Riwayat") }
                )
            }
        }
    ) { innerPadding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            if (!isOnline) {
                Surface(color = Color(0xFFFEF3C7), modifier = Modifier.fillMaxWidth()) {
                    Text(
                        text = "Koneksi internet terputus. Data disimpan lokal dan akan disinkronkan saat terhubung.",
                        modifier = Modifier.padding(10.dp),
                        color = Color(0xFF78350F)
                    )
                }
            }

            Box(modifier = Modifier.weight(1f)) {
                NavHost(navController = navController, startDestination = "home") {
                    composable("home") {
                        HomeScreen(
                            user = user,
                            schoolName = "Sahabat BK",
                            announcements = announcements,
                            onNavigate = { route -> navController.navigate(route) }
                        )
                    }
                    composable("riasec_quiz") {
                        RiasecQuizScreen(
                            onFinished = { calc ->
                                scope.launch {
                                    val saved = repo.saveRiasecResult(user, calc)
                                    activeResult = saved
                                    navController.navigate("riasec_result")
                                }
                            },
                            onBackHome = { navController.popBackStack() }
                        )
                    }
                    composable("riasec_result") {
                        val shown = activeResult
                        if (shown != null) {
                            RiasecResultScreen(
                                result = shown,
                                onRetake = { navController.navigate("riasec_quiz") },
                                onBookCounseling = { navController.navigate("counseling") }
                            )
                        }
                    }
                    composable("counseling") {
                        CounselingScreen(
                            user = user,
                            counselors = counselors,
                            slots = slots,
                            requests = requests,
                            onSubmitRequest = { counselor, date, time, topic, reason ->
                                scope.launch {
                                    repo.submitCounselingRequest(user, counselor, date, time, topic, reason)
                                }
                            },
                            onRespondRequest = { req, action, note, pDate, pTime ->
                                scope.launch {
                                    repo.respondCounselingRequest(user, req, action, note, pDate, pTime)
                                }
                            }
                        )
                    }
                    composable("sick") {
                        SickNoticeScreen(
                            user = user,
                            notices = sickNotices,
                            onSubmitNotice = { sName, sClass, date, reason, byParent, pName ->
                                scope.launch {
                                    repo.submitSickNotice(user, sName, sClass, date, reason, byParent, pName)
                                }
                            },
                            onConfirmNotice = { notice, note ->
                                scope.launch { repo.confirmSickNotice(user, notice, note) }
                            }
                        )
                    }
                    composable("history") {
                        HistoryScreen(
                            riasecResults = riasecResults,
                            requests = requests,
                            notices = sickNotices,
                            onOpenResult = { res ->
                                activeResult = res
                                navController.navigate("riasec_result")
                            }
                        )
                    }
                    composable("profile") {
                        ProfileSchoolScreen(
                            user = user,
                            school = null,
                            onSaveSchool = { info ->
                                scope.launch { repo.saveSchoolInfo(user, info) }
                            },
                            onSignOut = {
                                repo.signOut()
                                currentUser = null
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun rememberNetworkOnlineState(): androidx.compose.runtime.State<Boolean> {
    val context = LocalContext.current
    val cm = remember { context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager }
    val state = remember {
        val active = cm.activeNetwork
        val caps = cm.getNetworkCapabilities(active)
        mutableStateOf(caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true)
    }
    DisposableEffect(cm) {
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                state.value = true
            }
            override fun onLost(network: Network) {
                state.value = false
            }
        }
        cm.registerDefaultNetworkCallback(callback)
        onDispose { cm.unregisterNetworkCallback(callback) }
    }
    return state
}
