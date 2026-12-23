package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
<<<<<<< HEAD
import androidx.compose.ui.Alignment
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalEtapaObra
import com.tecal.engenhariaapp.data.local.LocalObra
<<<<<<< HEAD
import com.tecal.engenhariaapp.data.local.LocalVistoria
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
import com.tecal.engenhariaapp.data.local.UserSession

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    user: UserSession?,
    obras: List<LocalObra>,
    etapas: List<LocalEtapaObra>,
<<<<<<< HEAD
    vistoriasLocais: List<LocalVistoria>,
    pendentesCount: Int,
    syncing: Boolean,
    onSync: () -> Unit,
    onSyncPending: () -> Unit,
=======
    pendentesCount: Int,
    syncing: Boolean,
    onSync: () -> Unit,
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    onSelectObra: (LocalObra, String?) -> Unit,
    onSelectEtapa: (LocalEtapaObra) -> Unit,
    onOpenRevisao: () -> Unit,
    onLogout: () -> Unit
) {
    var selectedObra by remember { mutableStateOf<LocalObra?>(null) }
    var medicaoRef by remember { mutableStateOf("") }
<<<<<<< HEAD
    var searchQuery by remember { mutableStateOf("") }
    var showQueueDialog by remember { mutableStateOf(false) }

    val filteredObras = remember(obras, searchQuery) {
        if (searchQuery.isBlank()) obras
        else obras.filter {
            it.codigo.contains(searchQuery, ignoreCase = true) ||
                it.nome.contains(searchQuery, ignoreCase = true)
        }
    }
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("TECAL Engenharia") },
<<<<<<< HEAD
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
=======
                actions = {
                    if (user?.aprovador == true || user?.admin == true) {
                        TextButton(onClick = onOpenRevisao) { Text("Revisar") }
                    }
                    TextButton(onClick = onSync, enabled = !syncing) {
                        Text(if (syncing) "Sinc..." else "Sincronizar")
                    }
                    TextButton(onClick = onLogout) { Text("Sair") }
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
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
<<<<<<< HEAD
            ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(14.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text("Colaborador: ${user?.nome ?: "-"}", style = MaterialTheme.typography.titleSmall)
                        Text(
                            "Fila offline pendente: $pendentesCount vistoria(s)",
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                        TextButton(onClick = { showQueueDialog = true }) { Text("Ver Fila") }
                        if (pendentesCount > 0) {
                            FilledTonalButton(onClick = onSyncPending) { Text("Reenviar") }
                        }
                    }
=======
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("Colaborador: ${user?.nome ?: "-"}", style = MaterialTheme.typography.titleSmall)
                    Text("Fila offline pendente: $pendentesCount vistoria(s)", style = MaterialTheme.typography.bodySmall)
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                }
            }

            OutlinedTextField(
                value = medicaoRef,
                onValueChange = { medicaoRef = it },
                label = { Text("Referência da Medição (opcional)") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true
            )

            if (selectedObra == null) {
<<<<<<< HEAD
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Buscar obra por código ou nome") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true
                )
                Text("Selecione a Obra (Offline):", style = MaterialTheme.typography.titleMedium)
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(filteredObras) { obra ->
                        ElevatedCard(
=======
                Text("Selecione a Obra (Offline):", style = MaterialTheme.typography.titleMedium)
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(obras) { obra ->
                        Card(
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    selectedObra = obra
                                    onSelectObra(obra, medicaoRef.ifBlank { null })
                                }
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text("${obra.codigo} — ${obra.nome}", style = MaterialTheme.typography.titleSmall)
                                obra.localizacao?.let {
                                    Text(it, style = MaterialTheme.typography.bodySmall)
                                }
                            }
                        }
                    }
                }
            } else {
<<<<<<< HEAD
                Row(
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.fillMaxWidth()
                ) {
=======
                Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                    Text("Etapas de ${selectedObra!!.nome}:", style = MaterialTheme.typography.titleMedium)
                    TextButton(onClick = { selectedObra = null }) { Text("Trocar Obra") }
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(etapas) { etapa ->
<<<<<<< HEAD
                        ElevatedCard(
=======
                        Card(
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelectEtapa(etapa) }
                        ) {
                            Column(modifier = Modifier.padding(14.dp)) {
                                Text(etapa.nome, style = MaterialTheme.typography.titleSmall)
                                Text("Ordem ${etapa.ordem}", style = MaterialTheme.typography.bodySmall)
                            }
                        }
                    }
                }
            }
        }
    }
<<<<<<< HEAD

    if (showQueueDialog) {
        AlertDialog(
            onDismissRequest = { showQueueDialog = false },
            title = { Text("Histórico Offline (${vistoriasLocais.size})") },
            text = {
                LazyColumn(modifier = Modifier.heightIn(max = 320.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    items(vistoriasLocais) { v ->
                        Card(modifier = Modifier.fillMaxWidth()) {
                            Column(modifier = Modifier.padding(10.dp)) {
                                Text("Obra #${v.obraId} | Etapa #${v.etapaId}", style = MaterialTheme.typography.titleSmall)
                                Text("Status: ${v.status} | Sync: ${v.syncStatus}", style = MaterialTheme.typography.bodySmall)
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
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
}
