package com.tecal.engenhariaapp.ui.screens

<<<<<<< HEAD
import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
<<<<<<< HEAD
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
=======
import androidx.compose.ui.unit.dp
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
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
=======
    LaunchedEffect(Unit) { onRunChecks() }
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("Validações e Segurança") },
                navigationIcon = { TextButton(onClick = onBack) { Text("Voltar") } }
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

<<<<<<< HEAD
            if (permissionsDenied) {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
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
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(it, color = MaterialTheme.colorScheme.onErrorContainer)
                        TextButton(onClick = onRunChecks) { Text("Tentar novamente") }
                    }
=======
            state.error?.let {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Text(it, modifier = Modifier.padding(12.dp), color = MaterialTheme.colorScheme.onErrorContainer)
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                }
            }

            state.geoResult?.let { geo ->
<<<<<<< HEAD
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
=======
                Card(modifier = Modifier.fillMaxWidth()) {
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Localização no Contrato", style = MaterialTheme.typography.titleSmall)
                        Text(
                            if (geo.distanciaMetros != null) {
                                "Distância: ${geo.distanciaMetros} m — ${if (geo.foraPerimetro) "FORA DO PERÍMETRO" else "Dentro do perímetro"}"
                            } else {
                                "Coordenadas indisponíveis"
                            }
                        )
                    }
                }
            }

            if (state.missingQualificacoes.isNotEmpty()) {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text("Qualificações pendentes/vencidas: ${state.missingQualificacoes.joinToString()}")
                        Text("Ao prosseguir, um alerta de auditoria será enviado aos gestores.", style = MaterialTheme.typography.bodySmall)
                    }
                }
            }

            state.termos.forEach { termo ->
<<<<<<< HEAD
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
=======
                Card(modifier = Modifier.fillMaxWidth()) {
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(termo.titulo, style = MaterialTheme.typography.titleSmall)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(termo.conteudo, style = MaterialTheme.typography.bodySmall)
                    }
                }
            }

            if (state.termos.isNotEmpty()) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Checkbox(checked = state.termosAceitos, onCheckedChange = onAcceptTermos)
                    Text("Li e aceito os Termos de Segurança / DDS acima.")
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
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Iniciar Checklist")
            }
        }
    }
}
