package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalEtapaObra
import com.tecal.engenhariaapp.data.local.LocalObra
import com.tecal.engenhariaapp.data.local.UserSession

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    user: UserSession?,
    obras: List<LocalObra>,
    etapas: List<LocalEtapaObra>,
    pendentesCount: Int,
    syncing: Boolean,
    onSync: () -> Unit,
    onSelectObra: (LocalObra, String?) -> Unit,
    onSelectEtapa: (LocalEtapaObra) -> Unit,
    onOpenRevisao: () -> Unit,
    onLogout: () -> Unit
) {
    var selectedObra by remember { mutableStateOf<LocalObra?>(null) }
    var medicaoRef by remember { mutableStateOf("") }

    Scaffold(
        topBar = {
            TopAppBar(
                title = { Text("TECAL Engenharia") },
                actions = {
                    if (user?.aprovador == true || user?.admin == true) {
                        TextButton(onClick = onOpenRevisao) { Text("Revisar") }
                    }
                    TextButton(onClick = onSync, enabled = !syncing) {
                        Text(if (syncing) "Sinc..." else "Sincronizar")
                    }
                    TextButton(onClick = onLogout) { Text("Sair") }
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
            Card(modifier = Modifier.fillMaxWidth()) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text("Colaborador: ${user?.nome ?: "-"}", style = MaterialTheme.typography.titleSmall)
                    Text("Fila offline pendente: $pendentesCount vistoria(s)", style = MaterialTheme.typography.bodySmall)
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
                Text("Selecione a Obra (Offline):", style = MaterialTheme.typography.titleMedium)
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(obras) { obra ->
                        Card(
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
                Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Etapas de ${selectedObra!!.nome}:", style = MaterialTheme.typography.titleMedium)
                    TextButton(onClick = { selectedObra = null }) { Text("Trocar Obra") }
                }
                LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(etapas) { etapa ->
                        Card(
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
}
