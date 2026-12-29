package com.tecal.engenhariaapp.ui.screens

import android.Manifest
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.tecal.engenhariaapp.ui.components.AppTopBar
import com.tecal.engenhariaapp.ui.components.BadgeTone
import com.tecal.engenhariaapp.ui.components.StatusBadge
import com.tecal.engenhariaapp.ui.theme.*
import com.tecal.engenhariaapp.ui.viewmodel.GuardCheckState
import com.tecal.engenhariaapp.util.CepValidationStatus
import com.tecal.engenhariaapp.util.PermissionHelper
import com.tecal.engenhariaapp.util.PermissionState

@Composable
fun TermsAndGuardsScreen(
    state: GuardCheckState,
    onRunChecks: () -> Unit,
    onUpdateCep: (String) -> Unit,
    onValidateCep: () -> Unit,
    onSetJustificativa: (String) -> Unit,
    onAcceptTermos: (Boolean) -> Unit,
    onReportDesvio: (String, String) -> Unit,
    onProceed: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    var requestedBefore by remember { mutableStateOf(false) }
    var locationPermState by remember {
        mutableStateOf(
            if (PermissionHelper.hasLocationPermission(context)) PermissionState.GRANTED
            else PermissionState.DENIED_CAN_ASK
        )
    }
    var gpsEnabled by remember { mutableStateOf(PermissionHelper.isLocationEnabled(context)) }

    // Recheca permissões e GPS ao voltar das Configurações do sistema
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                val hasLoc = PermissionHelper.hasLocationPermission(context)
                locationPermState = if (hasLoc) {
                    PermissionState.GRANTED
                } else {
                    PermissionHelper.resolvePermissionState(
                        context,
                        Manifest.permission.ACCESS_FINE_LOCATION,
                        requestedBefore
                    )
                }
                gpsEnabled = PermissionHelper.isLocationEnabled(context)
                if (hasLoc && gpsEnabled && state.geoResult == null && !state.checking) {
                    onRunChecks()
                }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { _ ->
        requestedBefore = true
        val hasLoc = PermissionHelper.hasLocationPermission(context)
        locationPermState = if (hasLoc) {
            PermissionState.GRANTED
        } else {
            PermissionHelper.resolvePermissionState(
                context,
                Manifest.permission.ACCESS_FINE_LOCATION,
                wasRequestedBefore = true
            )
        }
        gpsEnabled = PermissionHelper.isLocationEnabled(context)
        if (hasLoc && gpsEnabled) {
            onRunChecks()
        }
    }

    LaunchedEffect(Unit) {
        if (PermissionHelper.hasLocationPermission(context) && PermissionHelper.hasCameraPermission(context)) {
            if (gpsEnabled) onRunChecks()
        } else {
            requestedBefore = true
            permissionLauncher.launch(
                arrayOf(
                    Manifest.permission.ACCESS_FINE_LOCATION,
                    Manifest.permission.ACCESS_COARSE_LOCATION,
                    Manifest.permission.CAMERA
                )
            )
        }
    }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Validações e Segurança",
                subtitle = "Pré-requisitos de Campo",
                showLogo = false,
                onBack = onBack
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .padding(16.dp)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (state.checking) {
                LinearProgressIndicator(
                    modifier = Modifier.fillMaxWidth(),
                    color = TecalOrange,
                    trackColor = TecalBorder
                )
                Text(
                    text = "Validando GPS, perímetro do contrato e qualificações...",
                    style = MaterialTheme.typography.bodySmall,
                    color = TecalSlate600
                )
            }

            // Tratamento explícito de permissão negada agora vs negada permanentemente
            if (locationPermState != PermissionState.GRANTED) {
                val isPermanent = locationPermState == PermissionState.PERMANENTLY_DENIED
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = TecalErrorLight,
                    border = BorderStroke(1.dp, TecalErrorBorder)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = if (isPermanent) {
                                "Permissão de localização bloqueada"
                            } else {
                                "Permissão de localização necessária"
                            },
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            color = TecalError
                        )
                        Text(
                            text = if (isPermanent) {
                                "Você marcou \"Não perguntar novamente\". Abra as Configurações do aplicativo para liberar Localização e Câmera."
                            } else {
                                "O aplicativo precisa da localização para validar sua presença no perímetro da obra."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = TecalError
                        )
                        Button(
                            onClick = {
                                if (isPermanent) {
                                    PermissionHelper.openAppSettings(context)
                                } else {
                                    requestedBefore = true
                                    permissionLauncher.launch(
                                        arrayOf(
                                            Manifest.permission.ACCESS_FINE_LOCATION,
                                            Manifest.permission.ACCESS_COARSE_LOCATION,
                                            Manifest.permission.CAMERA
                                        )
                                    )
                                }
                            },
                            colors = ButtonDefaults.buttonColors(
                                containerColor = TecalOrange,
                                contentColor = Color.White
                            ),
                            shape = MaterialTheme.shapes.small
                        ) {
                            Text(if (isPermanent) "Abrir Configurações" else "Tentar novamente")
                        }
                    }
                }
            } else if (!gpsEnabled) {
                // Fallback quando a permissão foi concedida mas o GPS do aparelho está desligado
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = TecalWarningLight,
                    border = BorderStroke(1.dp, TecalWarningBorder)
                ) {
                    Column(
                        modifier = Modifier.padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Text(
                            text = "GPS do aparelho desativado",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.Bold,
                            color = TecalWarning
                        )
                        Text(
                            text = "Ative a localização do dispositivo para registrar as coordenadas ou prossiga com aviso de ausência de GPS.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TecalWarning
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(
                                onClick = { PermissionHelper.openLocationSettings(context) },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = TecalOrange,
                                    contentColor = Color.White
                                ),
                                shape = MaterialTheme.shapes.small
                            ) {
                                Text("Ativar GPS")
                            }
                            OutlinedButton(
                                onClick = onRunChecks,
                                shape = MaterialTheme.shapes.small,
                                border = BorderStroke(1.dp, TecalWarningBorder)
                            ) {
                                Text("Verificar novamente", color = TecalWarning)
                            }
                        }
                    }
                }
            }

            state.error?.let {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = TecalErrorLight,
                    border = BorderStroke(1.dp, TecalErrorBorder)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(it, color = TecalError, style = MaterialTheme.typography.bodySmall)
                        TextButton(onClick = onRunChecks) {
                            Text("Tentar novamente", color = TecalError)
                        }
                    }
                }
            }

            state.geoResult?.let { geo ->
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "Localização no Contrato",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = TecalSlate900
                        )
                        Text(
                            text = if (geo.distanciaMetros != null) {
                                "Distância: ${geo.distanciaMetros} m — ${if (geo.foraPerimetro) "FORA DO PERÍMETRO" else "Dentro do perímetro"}"
                            } else {
                                "Coordenadas indisponíveis"
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = if (geo.foraPerimetro) TecalError else TecalSuccess
                        )
                    }
                }
            }

            // Validação de GPS por CEP da obra
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.medium,
                color = Color.White,
                border = BorderStroke(1.dp, TecalBorder)
            ) {
                Column(
                    modifier = Modifier.padding(14.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Validação por CEP da Obra",
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = TecalSlate900
                        )
                        state.cepCheck?.let { check ->
                            val (label, tone) = when (check.status) {
                                CepValidationStatus.COMPATIBLE -> "Compatível" to BadgeTone.SUCCESS
                                CepValidationStatus.DIVERGENT -> "Divergente" to BadgeTone.ORANGE
                                CepValidationStatus.UNAVAILABLE -> "Sem validação" to BadgeTone.NEUTRAL
                            }
                            StatusBadge(text = label, tone = tone)
                        }
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = state.cepInput,
                            onValueChange = onUpdateCep,
                            label = { Text("CEP (8 dígitos)") },
                            modifier = Modifier.weight(1f),
                            singleLine = true,
                            shape = MaterialTheme.shapes.small
                        )
                        Button(
                            onClick = onValidateCep,
                            enabled = !state.checkingCep && state.cepInput.length == 8,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = TecalNavy,
                                contentColor = Color.White
                            ),
                            shape = MaterialTheme.shapes.small
                        ) {
                            Text(if (state.checkingCep) "..." else "Validar")
                        }
                    }

                    state.cepCheck?.let { check ->
                        Text(
                            text = check.message,
                            style = MaterialTheme.typography.bodySmall,
                            color = when (check.status) {
                                CepValidationStatus.COMPATIBLE -> TecalSuccess
                                CepValidationStatus.DIVERGENT -> TecalOrange
                                CepValidationStatus.UNAVAILABLE -> TecalSlate500
                            }
                        )
                        if (check.status == CepValidationStatus.DIVERGENT) {
                            OutlinedTextField(
                                value = state.justificativaForaRaio,
                                onValueChange = onSetJustificativa,
                                label = { Text("Justificativa (fora do raio do CEP) *") },
                                modifier = Modifier.fillMaxWidth(),
                                singleLine = true,
                                shape = MaterialTheme.shapes.small
                            )
                        }
                    }
                }
            }

            if (state.missingQualificacoes.isNotEmpty()) {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = TecalErrorLight,
                    border = BorderStroke(1.dp, TecalErrorBorder)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "Qualificações pendentes/vencidas: ${state.missingQualificacoes.joinToString()}",
                            fontWeight = FontWeight.SemiBold,
                            color = TecalError
                        )
                        Text(
                            text = "Ao prosseguir, um alerta de auditoria será enviado aos gestores.",
                            style = MaterialTheme.typography.bodySmall,
                            color = TecalError
                        )
                    }
                }
            }

            state.termos.forEach { termo ->
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(termo.titulo, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold, color = TecalSlate900)
                        Text(termo.conteudo, style = MaterialTheme.typography.bodySmall, color = TecalSlate600)
                    }
                }
            }

            if (state.termos.isNotEmpty()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = state.termosAceitos, onCheckedChange = onAcceptTermos)
                    Text("Li e aceito os Termos de Segurança / DDS acima.", style = MaterialTheme.typography.bodyMedium, color = TecalSlate900)
                }
            }

            val blockedByFakeGps = state.geoResult?.isFakeGps == true
            val needsCepJustificativa = state.cepCheck?.status == CepValidationStatus.DIVERGENT &&
                state.justificativaForaRaio.isBlank()
            val canProceed = !state.checking && !blockedByFakeGps && !needsCepJustificativa &&
                (state.termos.isEmpty() || state.termosAceitos)

            Button(
                onClick = {
                    if (state.geoResult?.foraPerimetro == true) {
                        onReportDesvio("FORA_PERIMETRO", "Tentativa de checklist fora do raio do contrato (${state.geoResult.distanciaMetros}m)")
                    } else if (state.cepCheck?.status == CepValidationStatus.DIVERGENT) {
                        onReportDesvio("CEP_DIVERGENTE", "Fora do raio do CEP ${state.cepCheck.cep}: ${state.justificativaForaRaio}")
                    } else if (state.geoResult?.latitude == null) {
                        onReportDesvio("SEM_GPS", "Checklist iniciado sem coordenadas GPS disponíveis")
                    }
                    if (state.missingQualificacoes.isNotEmpty()) {
                        onReportDesvio("SEM_QUALIFICACAO", "Colaborador sem qualificações exigidas: ${state.missingQualificacoes}")
                    }
                    onProceed()
                },
                enabled = canProceed,
                modifier = Modifier
                    .fillMaxWidth()
                    .defaultMinSize(minHeight = 48.dp),
                shape = MaterialTheme.shapes.small,
                colors = ButtonDefaults.buttonColors(
                    containerColor = TecalOrange,
                    contentColor = Color.White
                )
            ) {
                Text("Iniciar Checklist", fontWeight = FontWeight.SemiBold)
            }
        }
    }
}
