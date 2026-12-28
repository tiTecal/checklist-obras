package com.tecal.engenhariaapp.ui.screens

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import com.tecal.engenhariaapp.ui.viewmodel.GuardCheckState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun TermsAndGuardsScreen(
    state: GuardCheckState,
    onRunChecks: () -> Unit,
    onAcceptTermos: (Boolean) -> Unit,
    onReportDesvio: (String, String) -> Unit,
    onProceed: () -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    var permissionsDenied by remember { mutableStateOf(false) }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { results ->
        val locGranted = results[Manifest.permission.ACCESS_FINE_LOCATION] == true ||
            results[Manifest.permission.ACCESS_COARSE_LOCATION] == true
        if (locGranted) {
            permissionsDenied = false
            onRunChecks()
        } else {
            permissionsDenied = true
        }
    }

    LaunchedEffect(Unit) {
        val hasLocation = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.ACCESS_FINE_LOCATION
        ) == PackageManager.PERMISSION_GRANTED
        val hasCamera = ContextCompat.checkSelfPermission(
            context,
            Manifest.permission.CAMERA
        ) == PackageManager.PERMISSION_GRANTED

        if (hasLocation && hasCamera) {
            onRunChecks()
        } else {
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
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text("Validações e Segurança", fontWeight = FontWeight.SemiBold) },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    titleContentColor = MaterialTheme.colorScheme.onPrimary
                ),
                navigationIcon = {
                    TextButton(onClick = onBack) {
                        Text("Voltar", color = MaterialTheme.colorScheme.onPrimary)
                    }
                }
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
                LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
                Text("Validando GPS, perímetro do contrato e qualificações...")
            }

            if (permissionsDenied) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text("Permissão de localização necessária para validar sua presença no contrato.")
                        Button(onClick = {
                            permissionLauncher.launch(
                                arrayOf(
                                    Manifest.permission.ACCESS_FINE_LOCATION,
                                    Manifest.permission.ACCESS_COARSE_LOCATION,
                                    Manifest.permission.CAMERA
                                )
                            )
                        }) { Text("Conceder Permissões") }
                    }
                }
            }

            state.error?.let {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(it, color = MaterialTheme.colorScheme.onErrorContainer)
                        TextButton(onClick = onRunChecks) { Text("Tentar novamente") }
                    }
                }
            }

            state.geoResult?.let { geo ->
                ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text("Localização no Contrato", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text(
                            if (geo.distanciaMetros != null) {
                                "Distância: ${geo.distanciaMetros} m — ${if (geo.foraPerimetro) "FORA DO PERÍMETRO" else "Dentro do perímetro"}"
                            } else {
                                "Coordenadas indisponíveis"
                            },
                            color = if (geo.foraPerimetro) MaterialTheme.colorScheme.error else MaterialTheme.colorScheme.primary
                        )
                    }
                }
            }

            if (state.missingQualificacoes.isNotEmpty()) {
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer),
                    shape = RoundedCornerShape(12.dp)
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text("Qualificações pendentes/vencidas: ${state.missingQualificacoes.joinToString()}", fontWeight = FontWeight.SemiBold)
                        Text("Ao prosseguir, um alerta de auditoria será enviado aos gestores.", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }

            state.termos.forEach { termo ->
                ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(termo.titulo, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text(termo.conteudo, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }

            if (state.termos.isNotEmpty()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = state.termosAceitos, onCheckedChange = onAcceptTermos)
                    Text("Li e aceito os Termos de Segurança / DDS acima.", style = MaterialTheme.typography.bodyMedium)
                }
            }

            val blockedByFakeOrNoGps = state.geoResult == null || state.geoResult.latitude == null || state.geoResult.isFakeGps

            Button(
                onClick = {
                    if (state.geoResult?.foraPerimetro == true) {
                        onReportDesvio("FORA_PERIMETRO", "Tentativa de checklist fora do raio do contrato (${state.geoResult.distanciaMetros}m)")
                    }
                    if (state.missingQualificacoes.isNotEmpty()) {
                        onReportDesvio("SEM_QUALIFICACAO", "Colaborador sem qualificações exigidas: ${state.missingQualificacoes}")
                    }
                    onProceed()
                },
                enabled = !state.checking && !blockedByFakeOrNoGps && state.termosAceitos,
                modifier = Modifier.fillMaxWidth().height(48.dp),
                shape = RoundedCornerShape(10.dp)
            ) {
                Text("Iniciar Checklist")
            }
        }
    }
}
