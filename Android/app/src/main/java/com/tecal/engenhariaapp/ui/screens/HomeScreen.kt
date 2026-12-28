package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalEtapaObra
import com.tecal.engenhariaapp.data.local.LocalObra
import com.tecal.engenhariaapp.data.local.LocalVistoria
import com.tecal.engenhariaapp.data.local.UserSession

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    user: UserSession?,
    obras: List<LocalObra>,
    etapas: List<LocalEtapaObra>,
    vistoriasLocais: List<LocalVistoria>,
    pendentesCount: Int,
    syncing: Boolean,
    onSync: () -> Unit,
    onSyncPending: () -> Unit,
    onSelectObra: (LocalObra, String?) -> Unit,
    onSelectEtapa: (LocalEtapaObra) -> Unit,
    onOpenRevisao: () -> Unit,
    onLogout: () -> Unit
) {
    var selectedObra by remember { mutableStateOf<LocalObra?>(null) }
    var medicaoRef by remember { mutableStateOf("") }
    var searchQuery by remember { mutableStateOf("") }
    var showQueueDialog by remember { mutableStateOf(false) }

    val filteredObras = remember(obras, searchQuery) {
        if (searchQuery.isBlank()) obras
        else obras.filter {
            it.codigo.contains(searchQuery, ignoreCase = true) ||
                it.nome.contains(searchQuery, ignoreCase = true)
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text("TECAL Engenharia", style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                        Text("Operação em Campo", style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.onPrimary.copy(alpha = 0.8f))
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    titleContentColor = MaterialTheme.colorScheme.onPrimary,
                    actionIconContentColor = MaterialTheme.colorScheme.onPrimary
                ),
                actions = {
                    if (user?.aprovador == true || user?.admin == true) {
                        TextButton(onClick = onOpenRevisao) {
                            Text("Revisar", color = MaterialTheme.colorScheme.onPrimary)
                        }
                    }
                    TextButton(onClick = onSync, enabled = !syncing) {
                        Text(if (syncing) "Sinc..." else "Sincronizar", color = MaterialTheme.colorScheme.onPrimary)
                    }
                    TextButton(onClick = onLogout) {
                        Text("Sair", color = MaterialTheme.colorScheme.onPrimary)
                    }
                }
            )
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .padding(16.dp)
                .fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            ElevatedCard(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(12.dp),
                colors = CardDefaults.elevatedCardColors(containerColor = MaterialTheme.colorScheme.surface)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(user?.nome ?: "-", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                        Text(
                            if (pendentesCount > 0) "Fila offline: $pendentesCount pendente(s)" else "Tudo sincronizado",
                            style = MaterialTheme.typography.bodySmall,
                            color = if (pendentesCount > 0) MaterialTheme.colorScheme.secondary else MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        TextButton(onClick = { showQueueDialog = true }) { Text("Histórico") }
                        if (pendentesCount > 0) {
                            FilledTonalButton(onClick = onSyncPending) { Text("Reenviar") }
                        }
                    }
                }
            }

            OutlinedTextField(
                value = medicaoRef,
                onValueChange = { medicaoRef = it },
                label = { Text("Referência da Medição (opcional)") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                shape = RoundedCornerShape(10.dp)
            )

            if (selectedObra == null) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Buscar obra por código ou nome") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = null) },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = RoundedCornerShape(10.dp)
                )
                Text(
                    "Obras Disponíveis (${filteredObras.size})",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.primary,
                    fontWeight = FontWeight.Bold
                )
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(filteredObras) { obra ->
                        OutlinedCard(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    selectedObra = obra
                                    onSelectObra(obra, medicaoRef.ifBlank { null })
                                },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            colors = CardDefaults.outlinedCardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text(obra.codigo, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.secondary, fontWeight = FontWeight.Bold)
                                Text(obra.nome, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                                obra.localizacao?.let {
                                    Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                            }
                        }
                    }
                }
            } else {
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(selectedObra!!.codigo, style = MaterialTheme.typography.labelSmall, color = MaterialTheme.colorScheme.secondary, fontWeight = FontWeight.Bold)
                        Text(selectedObra!!.nome, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.SemiBold)
                    }
                    TextButton(onClick = { selectedObra = null }) { Text("Trocar Obra") }
                }
                HorizontalDivider()
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(etapas) { etapa ->
                        OutlinedCard(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelectEtapa(etapa) },
                            shape = RoundedCornerShape(12.dp),
                            border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                            colors = CardDefaults.outlinedCardColors(containerColor = MaterialTheme.colorScheme.surface)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth().padding(14.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(etapa.nome, style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                                    Text("Etapa ${etapa.ordem}", style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
                                }
                                Text("Abrir →", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showQueueDialog) {
        AlertDialog(
            onDismissRequest = { showQueueDialog = false },
            title = { Text("Histórico Offline (${vistoriasLocais.size})") },
            text = {
                LazyColumn(modifier = Modifier.heightIn(max = 320.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(vistoriasLocais) { v ->
                        OutlinedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(8.dp)) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text("Obra #${v.obraId} | Etapa #${v.etapaId}", style = MaterialTheme.typography.titleSmall)
                                Text("Status: ${v.status} • Sync: ${v.syncStatus}", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showQueueDialog = false }) { Text("Fechar") }
            }
        )
    }
}
