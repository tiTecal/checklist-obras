package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AddTask
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudSync
import androidx.compose.material.icons.filled.Engineering
import androidx.compose.material.icons.filled.PendingActions
import androidx.compose.material.icons.filled.RateReview
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.WarningAmber
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalObra
import com.tecal.engenhariaapp.data.local.LocalVistoria
import com.tecal.engenhariaapp.data.local.UserSession
import com.tecal.engenhariaapp.domain.model.ApiHealthResult
import com.tecal.engenhariaapp.domain.model.ApiStatus
import com.tecal.engenhariaapp.domain.model.SyncProgressState
import com.tecal.engenhariaapp.ui.components.*
import com.tecal.engenhariaapp.ui.theme.*
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

@Composable
fun DashboardScreen(
    user: UserSession?,
    obras: List<LocalObra>,
    vistoriasLocais: List<LocalVistoria>,
    pendentesCount: Int,
    apiHealth: ApiHealthResult,
    lastSyncEpochMs: Long?,
    syncingCatalog: Boolean,
    syncProgress: SyncProgressState,
    authError: String?,
    onDismissAuthError: () -> Unit,
    onDismissSyncError: () -> Unit,
    onCheckApiHealth: () -> Unit,
    onSyncAll: () -> Unit,
    onNewChecklist: () -> Unit,
    onOpenHistory: () -> Unit,
    onOpenRevisao: () -> Unit
) {
    val semantic = TecalTheme.semantic

    val concluidosCount = remember(vistoriasLocais) {
        vistoriasLocais.count { it.syncStatus == "SYNCED" }
    }
    val recusadasCount = remember(vistoriasLocais) {
        vistoriasLocais.count { it.status == "RECUSADA" }
    }
    val obrasMap = remember(obras) { obras.associateBy { it.id } }
    val recentActivities = remember(vistoriasLocais) { vistoriasLocais.take(6) }
    val lastSyncFormatted = remember(lastSyncEpochMs) {
        lastSyncEpochMs?.let {
            SimpleDateFormat("dd/MM HH:mm", Locale.getDefault()).format(Date(it))
        } ?: "Nunca sincronizado"
    }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Dashboard Executivo",
                subtitle = "Visão Geral",
                actions = {
                    if (user?.aprovador == true || user?.admin == true) {
                        IconButton(onClick = onOpenRevisao) {
                            Icon(
                                imageVector = Icons.Default.RateReview,
                                contentDescription = "Validação e Relatórios",
                                tint = TecalSlate600
                            )
                        }
                    }
                    IconButton(
                        onClick = onSyncAll,
                        enabled = !syncingCatalog && !syncProgress.isSyncing
                    ) {
                        Icon(
                            imageVector = Icons.Default.Refresh,
                            contentDescription = "Sincronizar catálogo e fila",
                            tint = TecalSlate600
                        )
                    }
                }
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .padding(padding)
                .fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Cabeçalho estilo Web: Título + Saudação + Pill de Status da API
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.Top
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Dashboard de Engenharia",
                                    style = MaterialTheme.typography.titleLarge,
                                    fontWeight = FontWeight.Bold,
                                    color = TecalSlate900
                                )
                                Text(
                                    text = "Olá, ${user?.nome?.substringBefore(" ") ?: "Técnico"} • Última sinc.: $lastSyncFormatted",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TecalSlate500
                                )
                            }
                            StatusBadge(
                                text = when (apiHealth.status) {
                                    ApiStatus.ONLINE -> "Sistema Online"
                                    ApiStatus.OFFLINE -> "API Offline"
                                    ApiStatus.CHECKING -> "Verificando"
                                },
                                tone = when (apiHealth.status) {
                                    ApiStatus.ONLINE -> BadgeTone.SUCCESS
                                    ApiStatus.OFFLINE -> BadgeTone.ERROR
                                    ApiStatus.CHECKING -> BadgeTone.WARNING
                                }
                            )
                        }

                        HorizontalDivider(thickness = 1.dp, color = TecalBorder)

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = apiHealth.message ?: "Estado da comunicação com a API",
                                style = MaterialTheme.typography.labelSmall,
                                color = TecalSlate500,
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(
                                onClick = onCheckApiHealth,
                                contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = "Testar conexão",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = TecalOrange,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                    }
                }
            }

            if (!authError.isNullOrBlank()) {
                item {
                    ErrorRetryBanner(
                        message = authError,
                        onRetry = onSyncAll,
                        onDismiss = onDismissAuthError
                    )
                }
            }

            if (!syncProgress.lastError.isNullOrBlank()) {
                item {
                    ErrorRetryBanner(
                        message = syncProgress.lastError,
                        onRetry = onSyncAll,
                        onDismiss = onDismissSyncError
                    )
                }
            }

            if (syncingCatalog || syncProgress.isSyncing) {
                item {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = MaterialTheme.shapes.small,
                        color = TecalSlate50,
                        border = BorderStroke(1.dp, TecalBorder)
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = if (syncProgress.isSyncing) {
                                    "Enviando fila offline (${syncProgress.processedItems}/${syncProgress.totalItems})..."
                                } else {
                                    "Atualizando catálogo de obras..."
                                },
                                style = MaterialTheme.typography.labelMedium,
                                color = TecalSlate900,
                                fontWeight = FontWeight.SemiBold
                            )
                            LinearProgressIndicator(
                                modifier = Modifier.fillMaxWidth(),
                                color = TecalOrange,
                                trackColor = TecalBorder
                            )
                        }
                    }
                }
            }

            // Grid 2x2 de KPIs estilo Web (borda esquerda colorida + fundo branco + borda #E2E8F0)
            item {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        MetricSummaryCard(
                            label = "Pendentes",
                            value = pendentesCount.toString(),
                            icon = Icons.Default.PendingActions,
                            accentColor = TecalOrange,
                            subtitle = "Fila offline",
                            modifier = Modifier.weight(1f),
                            onClick = onOpenHistory
                        )
                        MetricSummaryCard(
                            label = "Em Andamento",
                            value = obras.size.toString(),
                            icon = Icons.Default.Engineering,
                            accentColor = semantic.sky,
                            subtitle = "Obras ativas",
                            modifier = Modifier.weight(1f),
                            onClick = onNewChecklist
                        )
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        MetricSummaryCard(
                            label = "Concluídos",
                            value = concluidosCount.toString(),
                            icon = Icons.Default.CheckCircle,
                            accentColor = semantic.success,
                            subtitle = "Sincronizados",
                            modifier = Modifier.weight(1f),
                            onClick = onOpenHistory
                        )
                        MetricSummaryCard(
                            label = "Recusadas",
                            value = recusadasCount.toString(),
                            icon = Icons.Default.WarningAmber,
                            accentColor = TecalError,
                            subtitle = "Em campo",
                            modifier = Modifier.weight(1f),
                            onClick = onOpenHistory
                        )
                    }
                }
            }

            // Atalhos Rápidos
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Button(
                        onClick = onNewChecklist,
                        modifier = Modifier
                            .weight(1f)
                            .defaultMinSize(minHeight = 46.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = TecalOrange,
                            contentColor = Color.White
                        ),
                        shape = MaterialTheme.shapes.small
                    ) {
                        Icon(
                            imageVector = Icons.Default.AddTask,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Novo Checklist", fontWeight = FontWeight.SemiBold)
                    }

                    OutlinedButton(
                        onClick = onSyncAll,
                        enabled = !syncingCatalog && !syncProgress.isSyncing,
                        modifier = Modifier
                            .weight(1f)
                            .defaultMinSize(minHeight = 46.dp),
                        shape = MaterialTheme.shapes.small,
                        border = BorderStroke(1.dp, TecalBorder)
                    ) {
                        Icon(
                            imageVector = Icons.Default.CloudSync,
                            contentDescription = null,
                            tint = TecalSlate900,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Sincronizar", color = TecalSlate900, fontWeight = FontWeight.SemiBold)
                    }
                }
            }

            // Container de Atividades Recentes estilo tabela web
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .background(TecalSlate50)
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Vistorias Recentes",
                                style = MaterialTheme.typography.titleSmall,
                                fontWeight = FontWeight.SemiBold,
                                color = TecalSlate900
                            )
                            if (vistoriasLocais.isNotEmpty()) {
                                TextButton(
                                    onClick = onOpenHistory,
                                    contentPadding = PaddingValues(horizontal = 6.dp, vertical = 0.dp)
                                ) {
                                    Text("Ver todas", style = MaterialTheme.typography.labelSmall, color = TecalOrange)
                                }
                            }
                        }

                        HorizontalDivider(thickness = 1.dp, color = TecalBorder)

                        if (recentActivities.isEmpty()) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(20.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Text(
                                    text = "Nenhuma vistoria registada",
                                    style = MaterialTheme.typography.bodyMedium,
                                    fontWeight = FontWeight.Medium,
                                    color = TecalSlate900
                                )
                                Text(
                                    text = "Selecione uma obra na aba Checklists para iniciar.",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TecalSlate500
                                )
                            }
                        } else {
                            recentActivities.forEachIndexed { index, vistoria ->
                                val obra = obrasMap[vistoria.obraId]
                                val (badgeLabel, badgeTone) = when (vistoria.syncStatus) {
                                    "SYNCED" -> "Sincronizado" to BadgeTone.SUCCESS
                                    "ERROR" -> "Erro no envio" to BadgeTone.ERROR
                                    else -> "Pendente Offline" to BadgeTone.ORANGE
                                }
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(horizontal = 14.dp, vertical = 10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(
                                        modifier = Modifier.weight(1f),
                                        verticalArrangement = Arrangement.spacedBy(2.dp)
                                    ) {
                                        Text(
                                            text = obra?.let { "${it.codigo} • ${it.nome}" } ?: "Obra #${vistoria.obraId}",
                                            style = MaterialTheme.typography.bodySmall,
                                            fontWeight = FontWeight.SemiBold,
                                            color = TecalSlate900
                                        )
                                        Text(
                                            text = "${vistoria.status} • ${vistoria.dataVistoriaIso.take(16).replace("T", " ")}",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = TecalSlate500
                                        )
                                    }
                                    StatusBadge(text = badgeLabel, tone = badgeTone)
                                }
                                if (index < recentActivities.lastIndex) {
                                    HorizontalDivider(thickness = 1.dp, color = TecalSlate100)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}
