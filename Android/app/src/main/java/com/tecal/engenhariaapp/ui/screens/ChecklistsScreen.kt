package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Assignment
import androidx.compose.material.icons.automirrored.filled.Sort
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.data.local.LocalEtapaObra
import com.tecal.engenhariaapp.data.local.LocalObra
import com.tecal.engenhariaapp.data.local.LocalVistoria
import com.tecal.engenhariaapp.domain.model.ObraSortOrder
import com.tecal.engenhariaapp.ui.components.*
import com.tecal.engenhariaapp.ui.theme.*

private enum class ObraFilterChip(val label: String) {
    ALL("Todas"),
    WITH_HISTORY("Com Vistorias"),
    PENDING("Com Pendência"),
    WITHOUT_HISTORY("Sem Vistoria")
}

@Composable
fun ChecklistsScreen(
    obras: List<LocalObra>,
    etapas: List<LocalEtapaObra>,
    vistoriasLocais: List<LocalVistoria>,
    syncingCatalog: Boolean,
    onSelectObra: (LocalObra, String?) -> Unit,
    onSelectEtapa: (LocalEtapaObra) -> Unit,
    onSyncCatalog: () -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var medicaoRef by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf(ObraFilterChip.ALL) }
    var sortOrder by remember { mutableStateOf(ObraSortOrder.CODE_ASC) }
    var showSortMenu by remember { mutableStateOf(false) }
    var activeObraForSheet by remember { mutableStateOf<LocalObra?>(null) }

    val vistoriasByObra = remember(vistoriasLocais) {
        vistoriasLocais.groupBy { it.obraId }
    }

    val filteredObras = remember(obras, vistoriasByObra, searchQuery, selectedFilter, sortOrder) {
        val base = obras.filter { obra ->
            val matchesQuery = searchQuery.isBlank() ||
                obra.codigo.contains(searchQuery, ignoreCase = true) ||
                obra.nome.contains(searchQuery, ignoreCase = true) ||
                (obra.localizacao?.contains(searchQuery, ignoreCase = true) == true)

            val list = vistoriasByObra[obra.id].orEmpty()
            val matchesFilter = when (selectedFilter) {
                ObraFilterChip.ALL -> true
                ObraFilterChip.WITH_HISTORY -> list.isNotEmpty()
                ObraFilterChip.PENDING -> list.any { it.syncStatus != "SYNCED" }
                ObraFilterChip.WITHOUT_HISTORY -> list.isEmpty()
            }
            matchesQuery && matchesFilter
        }

        when (sortOrder) {
            ObraSortOrder.CODE_ASC -> base.sortedBy { it.codigo }
            ObraSortOrder.NAME_ASC -> base.sortedBy { it.nome }
            ObraSortOrder.PROGRESS_DESC -> base.sortedByDescending { obra ->
                val list = vistoriasByObra[obra.id].orEmpty()
                if (list.isEmpty()) 0 else list.count { it.syncStatus == "SYNCED" } * 100 / list.size
            }
        }
    }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Obras e Etapas",
                subtitle = "Engenharia • ${filteredObras.size} obra(s)",
                actions = {
                    Box {
                        IconButton(onClick = { showSortMenu = true }) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.Sort,
                                contentDescription = "Ordenar obras",
                                tint = TecalSlate600
                            )
                        }
                        DropdownMenu(
                            expanded = showSortMenu,
                            onDismissRequest = { showSortMenu = false },
                            containerColor = Color.White
                        ) {
                            ObraSortOrder.entries.forEach { order ->
                                DropdownMenuItem(
                                    text = { Text(order.label, color = TecalSlate900) },
                                    onClick = {
                                        sortOrder = order
                                        showSortMenu = false
                                    }
                                )
                            }
                        }
                    }
                }
            )
        },
        floatingActionButton = {
            if (filteredObras.isNotEmpty()) {
                FloatingActionButton(
                    onClick = {
                        val target = activeObraForSheet ?: filteredObras.first()
                        activeObraForSheet = target
                        onSelectObra(target, medicaoRef.ifBlank { null })
                    },
                    containerColor = TecalOrange,
                    contentColor = Color.White
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = "Iniciar novo checklist"
                    )
                }
            }
        }
    ) { padding ->
        Column(
            modifier = Modifier
                .padding(padding)
                .fillMaxSize()
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 12.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Buscar por código, nome ou local") },
                    leadingIcon = { Icon(Icons.Default.Search, contentDescription = "Pesquisar", tint = TecalSlate500) },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { searchQuery = "" }) {
                                Icon(Icons.Default.Clear, contentDescription = "Limpar pesquisa", tint = TecalSlate500)
                            }
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = MaterialTheme.shapes.small,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = TecalSlate50,
                        focusedBorderColor = TecalNavy,
                        unfocusedBorderColor = TecalBorder
                    )
                )

                OutlinedTextField(
                    value = medicaoRef,
                    onValueChange = { medicaoRef = it },
                    label = { Text("Referência da Medição (opcional)") },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    shape = MaterialTheme.shapes.small,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color.White,
                        unfocusedContainerColor = TecalSlate50,
                        focusedBorderColor = TecalNavy,
                        unfocusedBorderColor = TecalBorder
                    )
                )

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    ObraFilterChip.entries.forEach { chip ->
                        FilterChip(
                            selected = selectedFilter == chip,
                            onClick = { selectedFilter = chip },
                            label = { Text(chip.label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = TecalSlate100,
                                selectedLabelColor = TecalSlate900
                            )
                        )
                    }
                }
            }

            HorizontalDivider(thickness = 1.dp, color = TecalBorder)

            if (syncingCatalog && obras.isEmpty()) {
                LazyColumn(
                    contentPadding = PaddingValues(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(4) { SkeletonLoadingCard() }
                }
            } else if (filteredObras.isEmpty()) {
                Box(modifier = Modifier.padding(16.dp)) {
                    EmptyStateView(
                        icon = Icons.AutoMirrored.Filled.Assignment,
                        title = "Nenhuma obra encontrada",
                        message = if (obras.isEmpty()) {
                            "Sincronize o catálogo para carregar as obras atribuídas ao seu perfil."
                        } else {
                            "Nenhuma obra corresponde aos filtros atuais."
                        },
                        actionLabel = if (obras.isEmpty()) "Sincronizar Catálogo" else "Limpar Filtros",
                        onAction = {
                            if (obras.isEmpty()) {
                                onSyncCatalog()
                            } else {
                                searchQuery = ""
                                selectedFilter = ObraFilterChip.ALL
                            }
                        }
                    )
                }
            } else {
                LazyColumn(
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 88.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    items(filteredObras, key = { it.id }) { obra ->
                        val vistoriasObra = vistoriasByObra[obra.id].orEmpty()
                        val syncedCount = vistoriasObra.count { it.syncStatus == "SYNCED" }
                        val pendingCount = vistoriasObra.count { it.syncStatus != "SYNCED" }
                        val progress = if (vistoriasObra.isEmpty()) 0f else (syncedCount.toFloat() / vistoriasObra.size.toFloat()).coerceIn(0f, 1f)
                        val progressPct = (progress * 100).toInt()
                        val latestDate = vistoriasObra.firstOrNull()?.dataVistoriaIso?.take(10) ?: "Sem registo"

                        val (badgeText, badgeTone) = when {
                            pendingCount > 0 -> "$pendingCount pendente(s)" to BadgeTone.ORANGE
                            vistoriasObra.isNotEmpty() -> "Sincronizada" to BadgeTone.SUCCESS
                            else -> "Disponível" to BadgeTone.SKY
                        }

                        Surface(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable {
                                    activeObraForSheet = obra
                                    onSelectObra(obra, medicaoRef.ifBlank { null })
                                },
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
                                        text = obra.codigo,
                                        style = MaterialTheme.typography.labelMedium,
                                        color = TecalOrange,
                                        fontWeight = FontWeight.Bold
                                    )
                                    StatusBadge(text = badgeText, tone = badgeTone)
                                }

                                Text(
                                    text = obra.nome,
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = TecalSlate900
                                )

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(
                                        text = obra.localizacao ?: "Contrato #${obra.contratoId}",
                                        style = MaterialTheme.typography.bodySmall,
                                        color = TecalSlate500
                                    )
                                    Text(
                                        text = "Última: $latestDate",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = TecalSlate500
                                    )
                                }

                                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(
                                            text = "Sincronização (${vistoriasObra.size} vistoria(s))",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = TecalSlate500
                                        )
                                        Text(
                                            text = "$progressPct%",
                                            style = MaterialTheme.typography.labelSmall,
                                            fontWeight = FontWeight.Bold,
                                            color = TecalSlate900
                                        )
                                    }
                                    LinearProgressIndicator(
                                        progress = { progress },
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(6.dp),
                                        color = if (pendingCount > 0) TecalOrange else TecalNavy,
                                        trackColor = TecalSlate100
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    activeObraForSheet?.let { selected ->
        AlertDialog(
            onDismissRequest = { activeObraForSheet = null },
            containerColor = Color.White,
            title = {
                Column {
                    Text(selected.codigo, style = MaterialTheme.typography.labelMedium, color = TecalOrange, fontWeight = FontWeight.Bold)
                    Text(selected.nome, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold, color = TecalSlate900)
                }
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        text = "Selecione a etapa para iniciar o checklist:",
                        style = MaterialTheme.typography.bodySmall,
                        color = TecalSlate500
                    )
                    if (etapas.isEmpty()) {
                        Text(
                            text = "A carregar etapas da obra...",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TecalSlate600
                        )
                    } else {
                        etapas.forEach { etapa ->
                            Surface(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        activeObraForSheet = null
                                        onSelectEtapa(etapa)
                                    },
                                shape = MaterialTheme.shapes.small,
                                color = TecalSlate50,
                                border = BorderStroke(1.dp, TecalBorder)
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(12.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "${etapa.ordem}. ${etapa.nome}",
                                        style = MaterialTheme.typography.bodyMedium,
                                        fontWeight = FontWeight.SemiBold,
                                        color = TecalSlate900
                                    )
                                    StatusBadge(text = "Iniciar", tone = BadgeTone.ORANGE)
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { activeObraForSheet = null }) {
                    Text("Fechar", color = TecalSlate600)
                }
            }
        )
    }
}
