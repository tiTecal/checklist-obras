package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.ui.viewmodel.RevisaoUiState

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun RevisaoScreen(
    state: RevisaoUiState,
    onLoad: () -> Unit,
    onOpenDetalhe: (Int) -> Unit,
    onCloseDetalhe: () -> Unit,
    onValidar: (Int) -> Unit,
    onReprovar: (Int, String) -> Unit,
    onBack: () -> Unit
) {
    LaunchedEffect(Unit) { onLoad() }

    var reprovarId by remember { mutableStateOf<Int?>(null) }
    var motivo by remember { mutableStateOf("") }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text("Revisão / Validação", fontWeight = FontWeight.SemiBold) },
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
        Column(modifier = Modifier.padding(padding).padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (state.loading) LinearProgressIndicator(modifier = Modifier.fillMaxWidth())
            state.message?.let { Text(it, color = MaterialTheme.colorScheme.primary, fontWeight = FontWeight.Medium) }

            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                items(state.vistorias) { v ->
                    ElevatedCard(modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(12.dp)) {
                        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text("${v.obraCodigo} — ${v.obra?.nome ?: ""}", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.SemiBold)
                            Text("Etapa: ${v.etapa?.nome ?: "-"} • Status: ${v.status}", style = MaterialTheme.typography.bodySmall)
                            Text("Responsável: ${v.usuario?.nome ?: "-"}", style = MaterialTheme.typography.bodySmall)
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedButton(onClick = { onOpenDetalhe(v.id) }, shape = RoundedCornerShape(8.dp)) { Text("Detalhes") }
                                Button(onClick = { onValidar(v.id) }, shape = RoundedCornerShape(8.dp)) { Text("Validar") }
                                OutlinedButton(onClick = { reprovarId = v.id; motivo = "" }, shape = RoundedCornerShape(8.dp)) { Text("Reprovar") }
                            }
                        }
                    }
                }
            }
        }
    }

    state.selectedDetail?.let { detail ->
        AlertDialog(
            onDismissRequest = onCloseDetalhe,
            title = { Text("${detail.obraCodigo} — ${detail.status}") },
            text = {
                LazyColumn(modifier = Modifier.heightIn(max = 360.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(detail.respostas) { r ->
                        Column {
                            Text(r.item?.titulo ?: "Item", style = MaterialTheme.typography.titleSmall)
                            Text("Resposta: ${r.resposta}")
                            r.observacao?.let { Text("Obs: $it", style = MaterialTheme.typography.bodySmall) }
                        }
                    }
                    if (detail.imagens.isNotEmpty()) {
                        item {
                            Text("${detail.imagens.size} foto(s) anexada(s) nesta vistoria.", style = MaterialTheme.typography.bodySmall)
                        }
                    }
                }
            },
            confirmButton = {
                Button(onClick = { onValidar(detail.id) }) { Text("Validar") }
            },
            dismissButton = {
                Row {
                    TextButton(onClick = {
                        onCloseDetalhe()
                        reprovarId = detail.id
                        motivo = ""
                    }) { Text("Reprovar") }
                    TextButton(onClick = onCloseDetalhe) { Text("Fechar") }
                }
            }
        )
    }

    if (reprovarId != null) {
        AlertDialog(
            onDismissRequest = { reprovarId = null },
            title = { Text("Motivo da Reprovação") },
            text = {
                OutlinedTextField(
                    value = motivo,
                    onValueChange = { motivo = it },
                    label = { Text("Motivo") }
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        val id = reprovarId!!
                        reprovarId = null
                        onReprovar(id, motivo)
                    },
                    enabled = motivo.isNotBlank()
                ) { Text("Confirmar") }
            },
            dismissButton = {
                TextButton(onClick = { reprovarId = null }) { Text("Cancelar") }
            }
        )
    }
}
