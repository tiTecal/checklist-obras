package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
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
    LaunchedEffect(Unit) { onRunChecks() }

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

            state.error?.let {
                Card(colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.errorContainer)) {
                    Text(it, modifier = Modifier.padding(12.dp), color = MaterialTheme.colorScheme.onErrorContainer)
                }
            }

            state.geoResult?.let { geo ->
                Card(modifier = Modifier.fillMaxWidth()) {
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
                Card(modifier = Modifier.fillMaxWidth()) {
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
