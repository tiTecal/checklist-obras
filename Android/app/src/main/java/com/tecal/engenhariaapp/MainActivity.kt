package com.tecal.engenhariaapp

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.*
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import com.tecal.engenhariaapp.data.remote.AppVersionDto
import com.tecal.engenhariaapp.ui.screens.*
import com.tecal.engenhariaapp.ui.theme.TecalEngenhariaTheme
import com.tecal.engenhariaapp.ui.viewmodel.AuthViewModel
import com.tecal.engenhariaapp.ui.viewmodel.ChecklistViewModel
import com.tecal.engenhariaapp.ui.viewmodel.RevisaoViewModel
import com.tecal.engenhariaapp.util.AppUpdater

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            TecalEngenhariaTheme {
                val navController = rememberNavController()
                val authVm: AuthViewModel = viewModel()
                val checklistVm: ChecklistViewModel = viewModel()
                val revisaoVm: RevisaoViewModel = viewModel()

                val authState by authVm.state.collectAsState()
                var availableUpdate by remember { mutableStateOf<AppVersionDto?>(null) }

                LaunchedEffect(Unit) {
                    availableUpdate = AppUpdater.checkForUpdate(this@MainActivity)
                }

                val startDest = if (authState.isLoggedIn) "home" else "login"

                NavHost(navController = navController, startDestination = startDest) {
                    composable("login") {
                        LaunchedEffect(authState.isLoggedIn) {
                            if (authState.isLoggedIn) {
                                navController.navigate("home") {
                                    popUpTo("login") { inclusive = true }
                                }
                            }
                        }
                        LoginScreen(state = authState, onLogin = authVm::login)
                    }

                    composable("home") {
                        val obras by checklistVm.obras.collectAsState()
                        val etapas by checklistVm.etapas.collectAsState()
<<<<<<< HEAD
                        val vistoriasLocais by checklistVm.vistoriasLocais.collectAsState()
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                        val pendentes by checklistVm.pendentesCount.collectAsState()

                        HomeScreen(
                            user = authState.user,
                            obras = obras,
                            etapas = etapas,
<<<<<<< HEAD
                            vistoriasLocais = vistoriasLocais,
                            pendentesCount = pendentes,
                            syncing = authState.syncing,
                            onSync = authVm::syncCatalog,
                            onSyncPending = checklistVm::syncPendingNow,
=======
                            pendentesCount = pendentes,
                            syncing = authState.syncing,
                            onSync = authVm::syncCatalog,
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            onSelectObra = checklistVm::selectObra,
                            onSelectEtapa = { etapa ->
                                checklistVm.selectEtapa(etapa)
                                navController.navigate("guards")
                            },
                            onOpenRevisao = { navController.navigate("revisao") },
                            onLogout = {
                                authVm.logout()
                                navController.navigate("login") {
                                    popUpTo("home") { inclusive = true }
                                }
                            }
                        )
                    }

                    composable("guards") {
                        val guardState by checklistVm.guardState.collectAsState()
                        TermsAndGuardsScreen(
                            state = guardState,
                            onRunChecks = checklistVm::runPreChecks,
                            onAcceptTermos = checklistVm::setTermosAceitos,
                            onReportDesvio = checklistVm::registrarDesvioSeguranca,
                            onProceed = { navController.navigate("checklist") },
                            onBack = { navController.popBackStack() }
                        )
                    }

                    composable("checklist") {
                        val itens by checklistVm.itens.collectAsState()
                        val respostas by checklistVm.respostas.collectAsState()
                        val observacoes by checklistVm.observacoes.collectAsState()
                        val fotos by checklistVm.fotosPorItem.collectAsState()
                        val activeJobs by checklistVm.activePhotoJobs.collectAsState()
<<<<<<< HEAD
                        val validationError by checklistVm.validationError.collectAsState()
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

                        ChecklistFormScreen(
                            itens = itens,
                            respostas = respostas,
                            observacoes = observacoes,
                            fotosPorItem = fotos,
                            activePhotoJobs = activeJobs,
<<<<<<< HEAD
                            validationError = validationError,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            onSetResposta = checklistVm::setResposta,
                            onSetObservacao = checklistVm::setObservacao,
                            onPhotoCaptured = checklistVm::processPhoto,
                            onSaveConcluida = {
                                checklistVm.salvarVistoria(status = "CONCLUIDA") {
                                    navController.popBackStack("home", inclusive = false)
                                }
                            },
                            onSaveRecusada = { motivo ->
                                checklistVm.salvarVistoria(status = "RECUSADA", motivoRecusa = motivo) {
                                    navController.popBackStack("home", inclusive = false)
                                }
                            },
                            onBack = { navController.popBackStack() }
                        )
                    }

                    composable("revisao") {
                        val revisaoState by revisaoVm.state.collectAsState()
                        RevisaoScreen(
                            state = revisaoState,
                            onLoad = { revisaoVm.carregar() },
<<<<<<< HEAD
                            onOpenDetalhe = revisaoVm::abrirDetalhe,
                            onCloseDetalhe = revisaoVm::fecharDetalhe,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            onValidar = { id -> revisaoVm.atualizarStatus(id, "VALIDADA") },
                            onReprovar = { id, motivo -> revisaoVm.atualizarStatus(id, "REPROVADA", motivo) },
                            onBack = { navController.popBackStack() }
                        )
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
