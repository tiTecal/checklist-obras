package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CloudUpload
import androidx.compose.material.icons.filled.History
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalObra
import com.tecal.engenhariaapp.data.local.LocalVistoria
import com.tecal.engenhariaapp.domain.model.HistoryPeriodFilter
import com.tecal.engenhariaapp.domain.model.SyncProgressState
import com.tecal.engenhariaapp.ui.components.*
import com.tecal.engenhariaapp.ui.theme.*
import java.text.SimpleDateFormat
import java.util.Locale
import java.util.TimeZone

@Composable
fun HistoryScreen(
    vistorias: List<LocalVistoria>,
    obras: List<LocalObra>,
    syncProgress: SyncProgressState,
    onSyncAllPending: () -> Unit,
    onRetryItem: (Long) -> Unit,
    onDismissSyncError: () -> Unit
) {
    var periodFilter by remember { mutableStateOf(HistoryPeriodFilter.ALL) }
    var inspectingVistoria by remember { mutableStateOf<LocalVistoria?>(null) }

    val obrasMap = remember(obras) { obras.associateBy { it.id } }

    val filteredVistorias = remember(vistorias, periodFilter) {
        val now = System.currentTimeMillis()
        val oneDayMs = 24L * 60L * 60L * 1000L
        vistorias.filter { v ->
            when (periodFilter) {
                HistoryPeriodFilter.ALL -> true
                HistoryPeriodFilter.PENDING_ONLY -> v.syncStatus != "SYNCED"
                HistoryPeriodFilter.TODAY -> {
                    val ts = parseIsoEpoch(v.dataVistoriaIso)
                    ts == null || (now - ts) <= oneDayMs
                }
                HistoryPeriodFilter.LAST_7_DAYS -> {
                    val ts = parseIsoEpoch(v.dataVistoriaIso)
                    ts == null || (now - ts) <= 7L * oneDayMs
                }
            }
        }
    }

    val pendingCount = remember(vistorias) { vistorias.count { it.syncStatus != "SYNCED" } }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Histórico e Relatórios",
                subtitle = "$pendingCount pendente(s) • ${vistorias.size} total",
                actions = {
                    if (pendingCount > 0) {
                        TextButton(
                            onClick = onSyncAllPending,
                            enabled = !syncProgress.isSyncing
                        ) {
                            Text(
                                text = if (syncProgress.isSyncing) "Enviando..." else "Enviar Fila",
                                color = TecalOrange,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .fillMaxSize()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 16.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                HistoryPeriodFilter.entries.forEach { filter ->
                    FilterChip(
                        selected = periodFilter == filter,
                        onClick = { periodFilter = filter },
                        label = { Text(filter.label) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TecalSlate100,
                            selectedLabelColor = TecalSlate900
                        )
                    )
                }
            }

            HorizontalDivider(thickness = 1.dp, color = TecalBorder)

            if (syncProgress.isSyncing) {
                LinearProgressIndicator(
                    modifier = Modifier.fillMaxWidth(),
                    color = TecalOrange,
                    trackColor = TecalBorder
                )
            }

            if (!syncProgress.lastError.isNullOrBlank()) {
                Box(modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                    ErrorRetryBanner(
                        message = syncProgress.lastError,
                        onRetry = onSyncAllPending,
                        onDismiss = onDismissSyncError
                    )
                }
            }

            if (filteredVistorias.isEmpty()) {
                Box(modifier = Modifier.padding(16.dp)) {
                    EmptyStateView(
                        icon = Icons.Default.History,
                        title = "Sem registos neste período",
                        message = "As vistorias concluídas ou recusadas em campo aparecerão aqui com o estado de sincronização."
                    )
                }
            } else {
                LazyColumn(
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(filteredVistorias, key = { it.localId }) { vistoria ->
                        val obra = obrasMap[vistoria.obraId]
                        val (syncLabel, syncTone) = when (vistoria.syncStatus) {
                            "SYNCED" -> "Sincronizado" to BadgeTone.SUCCESS
                            "ERROR" -> "Erro no envio" to BadgeTone.ERROR
                            else -> "Pendente Offline" to BadgeTone.ORANGE
                        }

                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { inspectingVistoria = vistoria },
                            shape = MaterialTheme.shapes.medium,
                            color = Color.White,
                            border = BorderStroke(1.dp, TecalBorder)
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = obra?.let { "${it.codigo} • ${it.nome}" } ?: "Obra #${vistoria.obraId}",
                                        style = MaterialTheme.typography.titleSmall,
                                        fontWeight = FontWeight.Bold,
                                        color = TecalSlate900,
                                        modifier = Modifier.weight(1f)
                                    )
                                    StatusBadge(text = syncLabel, tone = syncTone)
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                                        Text(
                                            text = "Resultado: ${vistoria.status}" + (vistoria.medicaoRef?.let { " • Medição: $it" } ?: ""),
                                            style = MaterialTheme.typography.bodySmall,
                                            color = TecalSlate600
                                        )
                                        Text(
                                            text = "Data/Hora: ${vistoria.dataVistoriaIso.take(19).replace("T", " ")}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = TecalSlate500
                                        )
                                    }

                                    if (vistoria.syncStatus != "SYNCED") {
                                        Button(
                                            onClick = { onRetryItem(vistoria.localId) },
                                            enabled = !syncProgress.isSyncing,
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = TecalOrange,
                                                contentColor = Color.White
                                            ),
                                            shape = MaterialTheme.shapes.small,
                                            contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp)
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.CloudUpload,
                                                contentDescription = "Reenviar vistoria",
                                                modifier = Modifier.size(16.dp)
                                            )
                                            Spacer(modifier = Modifier.width(6.dp))
                                            Text("Reenviar", style = MaterialTheme.typography.labelMedium)
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    inspectingVistoria?.let { v ->
        val obra = obrasMap[v.obraId]
        AlertDialog(
            onDismissRequest = { inspectingVistoria = null },
            containerColor = Color.White,
            title = {
                Text(
                    text = "Resumo do Relatório #${v.localId}",
                    style = MaterialTheme.typography.titleMedium,
                    fontWeight = FontWeight.Bold,
                    color = TecalSlate900
                )
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    ReportField("Obra", obra?.let { "${it.codigo} - ${it.nome}" } ?: "#${v.obraId}")
                    ReportField("Etapa ID", "#${v.etapaId}")
                    ReportField("Status", v.status)
                    ReportField("Sincronização", v.syncStatus)
                    ReportField("Data/Hora", v.dataVistoriaIso.take(19).replace("T", " "))
                    v.medicaoRef?.let { ReportField("Medição", it) }
                    v.motivoRecusa?.let { ReportField("Motivo da Recusa", it) }
                    ReportField("Perímetro", if (v.foraPerimetro) "Fora do perímetro" else "Dentro do perímetro")
                    ReportField("UUID", v.uuid)
                }
            },
            confirmButton = {
                if (v.syncStatus != "SYNCED") {
                    Button(
                        onClick = {
                            onRetryItem(v.localId)
                            inspectingVistoria = null
                        },
                        colors = ButtonDefaults.buttonColors(
                            containerColor = TecalOrange,
                            contentColor = Color.White
                        )
                    ) {
                        Text("Reenviar Agora")
                    }
                }
            },
            dismissButton = {
                TextButton(onClick = { inspectingVistoria = null }) {
                    Text("Fechar", color = TecalSlate600)
                }
            }
        )
    }
}

@Composable
private fun ReportField(label: String, value: String) {
    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = MaterialTheme.shapes.extraSmall,
        color = TecalSlate50,
        border = BorderStroke(1.dp, TecalBorder)
    ) {
        Column(modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)) {
            Text(label, style = MaterialTheme.typography.labelSmall, color = TecalSlate500)
            Text(value, style = MaterialTheme.typography.bodySmall, fontWeight = FontWeight.Medium, color = TecalSlate900)
        }
    }
}

private fun parseIsoEpoch(iso: String): Long? {
    val formats = listOf(
        "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
        "yyyy-MM-dd'T'HH:mm:ss'Z'",
        "yyyy-MM-dd'T'HH:mm:ss"
    )
    for (pattern in formats) {
        val parsed = runCatching {
            SimpleDateFormat(pattern, Locale.US).apply {
                timeZone = TimeZone.getTimeZone("UTC")
            }.parse(iso)?.time
        }.getOrNull()
        if (parsed != null) return parsed
    }
    return null
}
