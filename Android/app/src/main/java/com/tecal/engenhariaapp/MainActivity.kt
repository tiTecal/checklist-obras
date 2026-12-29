package com.tecal.engenhariaapp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.tecal.engenhariaapp.data.remote.AppVersionDto
import com.tecal.engenhariaapp.ui.navigation.AppRoute
import com.tecal.engenhariaapp.ui.navigation.MainTab
import com.tecal.engenhariaapp.ui.navigation.TecalBottomNavBar
import com.tecal.engenhariaapp.ui.navigation.navigateToMainTab
import com.tecal.engenhariaapp.ui.screens.*
import com.tecal.engenhariaapp.ui.theme.TecalEngenhariaTheme
import com.tecal.engenhariaapp.ui.viewmodel.AuthViewModel
import com.tecal.engenhariaapp.ui.viewmodel.ChecklistViewModel
import com.tecal.engenhariaapp.ui.viewmodel.RevisaoViewModel
import com.tecal.engenhariaapp.ui.viewmodel.SettingsViewModel
import com.tecal.engenhariaapp.util.AppUpdater

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            val settingsVm: SettingsViewModel = viewModel()
            val themeMode by settingsVm.themeMode.collectAsState()

            TecalEngenhariaTheme(themeMode = themeMode) {
                val navController = rememberNavController()
                val authVm: AuthViewModel = viewModel()
                val checklistVm: ChecklistViewModel = viewModel()
                val revisaoVm: RevisaoViewModel = viewModel()

                val authState by authVm.state.collectAsState()
                val obras by checklistVm.obras.collectAsState()
                val etapas by checklistVm.etapas.collectAsState()
                val vistoriasLocais by checklistVm.vistoriasLocais.collectAsState()
                val pendentesCount by checklistVm.pendentesCount.collectAsState()
                val syncProgress by checklistVm.syncProgress.collectAsState()

                val baseUrl by settingsVm.baseUrl.collectAsState()
                val apiHealth by settingsVm.apiHealth.collectAsState()
                val lastSyncEpochMs by settingsVm.lastSyncEpochMs.collectAsState()

                var availableUpdate by remember { mutableStateOf<AppVersionDto?>(null) }

                LaunchedEffect(Unit) {
                    availableUpdate = AppUpdater.checkForUpdate(this@MainActivity)
                }

                val navBackStackEntry by navController.currentBackStackEntryAsState()
                val currentRoute = navBackStackEntry?.destination?.route
                val showBottomBar = currentRoute in MainTab.routes

                val startDest = if (authState.isLoggedIn) MainTab.DASHBOARD.route else AppRoute.Login.route

                Scaffold(
                    bottomBar = {
                        if (showBottomBar) {
                            TecalBottomNavBar(
                                currentRoute = currentRoute,
                                pendentesCount = pendentesCount,
                                onSelectTab = { tab -> navController.navigateToMainTab(tab) }
                            )
                        }
                    }
                ) { innerPadding ->
                    NavHost(
                        navController = navController,
                        startDestination = startDest,
                        modifier = Modifier.padding(innerPadding)
                    ) {
                        composable(AppRoute.Login.route) {
                            LaunchedEffect(authState.isLoggedIn) {
                                if (authState.isLoggedIn) {
                                    navController.navigate(MainTab.DASHBOARD.route) {
                                        popUpTo(AppRoute.Login.route) { inclusive = true }
                                    }
                                }
                            }
                            LoginScreen(
                                state = authState,
                                currentBaseUrl = baseUrl,
                                apiHealth = apiHealth,
                                onLogin = authVm::login,
                                onTestConnection = settingsVm::testApiConnection,
                                onDismissError = authVm::clearError
                            )
                        }

                        composable(MainTab.DASHBOARD.route) {
                            DashboardScreen(
                                user = authState.user,
                                obras = obras,
                                vistoriasLocais = vistoriasLocais,
                                pendentesCount = pendentesCount,
                                apiHealth = apiHealth,
                                lastSyncEpochMs = lastSyncEpochMs,
                                syncingCatalog = authState.syncing,
                                syncProgress = syncProgress,
                                authError = authState.error,
                                onDismissAuthError = authVm::clearError,
                                onDismissSyncError = checklistVm::clearSyncError,
                                onCheckApiHealth = settingsVm::testApiConnection,
                                onSyncAll = {
                                    authVm.syncCatalog()
                                    checklistVm.syncPendingNow()
                                    settingsVm.testApiConnection()
                                },
                                onNewChecklist = { navController.navigateToMainTab(MainTab.CHECKLISTS) },
                                onOpenHistory = { navController.navigateToMainTab(MainTab.HISTORY) },
                                onOpenRevisao = { navController.navigate(AppRoute.Revisao.route) }
                            )
                        }

                        composable(MainTab.CHECKLISTS.route) {
                            ChecklistsScreen(
                                obras = obras,
                                etapas = etapas,
                                vistoriasLocais = vistoriasLocais,
                                syncingCatalog = authState.syncing,
                                onSelectObra = checklistVm::selectObra,
                                onSelectEtapa = { etapa ->
                                    checklistVm.selectEtapa(etapa)
                                    navController.navigate(AppRoute.Guards.route)
                                },
                                onSyncCatalog = authVm::syncCatalog
                            )
                        }

                        composable(MainTab.HISTORY.route) {
                            HistoryScreen(
                                vistorias = vistoriasLocais,
                                obras = obras,
                                syncProgress = syncProgress,
                                onSyncAllPending = checklistVm::syncPendingNow,
                                onRetryItem = checklistVm::syncSinglePending,
                                onDismissSyncError = checklistVm::clearSyncError
                            )
                        }

                        composable(MainTab.PROFILE.route) {
                            ProfileScreen(
                                user = authState.user,
                                pendentesCount = pendentesCount,
                                themeMode = themeMode,
                                baseUrl = baseUrl,
                                apiHealth = apiHealth,
                                onSelectTheme = settingsVm::setThemeMode,
                                onSaveBaseUrl = settingsVm::updateBaseUrl,
                                onResetBaseUrl = settingsVm::resetBaseUrl,
                                onTestConnection = settingsVm::testApiConnection,
                                onLogout = {
                                    authVm.logout()
                                    navController.navigate(AppRoute.Login.route) {
                                        popUpTo(0) { inclusive = true }
                                    }
                                }
                            )
                        }

                        composable(AppRoute.Guards.route) {
                            val guardState by checklistVm.guardState.collectAsState()
                            TermsAndGuardsScreen(
                                state = guardState,
                                onRunChecks = checklistVm::runPreChecks,
                                onUpdateCep = checklistVm::updateCepInput,
                                onValidateCep = checklistVm::validateCep,
                                onSetJustificativa = checklistVm::setJustificativaForaRaio,
                                onAcceptTermos = checklistVm::setTermosAceitos,
                                onReportDesvio = checklistVm::registrarDesvioSeguranca,
                                onProceed = { navController.navigate(AppRoute.ChecklistForm.route) },
                                onBack = {
                                    checklistVm.clearActiveDraft()
                                    navController.popBackStack()
                                }
                            )
                        }

                        composable(AppRoute.ChecklistForm.route) {
                            val itens by checklistVm.itens.collectAsState()
                            val respostas by checklistVm.respostas.collectAsState()
                            val observacoes by checklistVm.observacoes.collectAsState()
                            val fotos by checklistVm.fotosPorItem.collectAsState()
                            val activeJobs by checklistVm.activePhotoJobs.collectAsState()
                            val validationError by checklistVm.validationError.collectAsState()

                            ChecklistFormScreen(
                                itens = itens,
                                respostas = respostas,
                                observacoes = observacoes,
                                fotosPorItem = fotos,
                                activePhotoJobs = activeJobs,
                                validationError = validationError,
                                onSetResposta = checklistVm::setResposta,
                                onSetObservacao = checklistVm::setObservacao,
                                onPhotoCaptured = checklistVm::processPhoto,
                                onSaveConcluida = {
                                    checklistVm.salvarVistoria(status = "CONCLUIDA") {
                                        navController.popBackStack(MainTab.CHECKLISTS.route, inclusive = false)
                                    }
                                },
                                onSaveRecusada = { motivo ->
                                    checklistVm.salvarVistoria(status = "RECUSADA", motivoRecusa = motivo) {
                                        navController.popBackStack(MainTab.CHECKLISTS.route, inclusive = false)
                                    }
                                },
                                onBack = { navController.popBackStack() }
                            )
                        }

                        composable(AppRoute.Revisao.route) {
                            val revisaoState by revisaoVm.state.collectAsState()
                            RevisaoScreen(
                                state = revisaoState,
                                onLoad = { revisaoVm.carregar() },
                                onOpenDetalhe = revisaoVm::abrirDetalhe,
                                onCloseDetalhe = revisaoVm::fecharDetalhe,
                                onValidar = { id -> revisaoVm.atualizarStatus(id, "VALIDADA") },
                                onReprovar = { id, motivo -> revisaoVm.atualizarStatus(id, "REPROVADA", motivo) },
                                onBack = { navController.popBackStack() }
                            )
                        }
                    }
                }

                availableUpdate?.let { update ->
                    AlertDialog(
                        onDismissRequest = { if (!update.mandatory) availableUpdate = null },
                        title = { Text("Atualização Disponível (v${update.versionName})") },
                        text = { Text(update.releaseNotes) },
                        confirmButton = {
                            Button(onClick = {
                                AppUpdater.startApkDownload(this@MainActivity, update.apkUrl, update.versionName)
                                availableUpdate = null
                            }) { Text("Atualizar") }
                        },
                        dismissButton = {
                            if (!update.mandatory) {
                                TextButton(onClick = { availableUpdate = null }) { Text("Depois") }
                            }
                        }
                    )
                }
            }
        }
    }
}
