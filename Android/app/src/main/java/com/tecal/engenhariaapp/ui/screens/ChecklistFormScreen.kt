package com.tecal.engenhariaapp.ui.screens

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
<<<<<<< HEAD
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import coil.compose.AsyncImage
import com.tecal.engenhariaapp.data.local.ItemChecklistComObrigatorio
import kotlinx.serialization.json.Json
import java.io.File

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ChecklistFormScreen(
    itens: List<ItemChecklistComObrigatorio>,
=======
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import com.tecal.engenhariaapp.data.local.LocalItemChecklist
import java.io.File

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChecklistFormScreen(
    itens: List<LocalItemChecklist>,
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    respostas: Map<Int, String>,
    observacoes: Map<Int, String>,
    fotosPorItem: Map<Int, String>,
    activePhotoJobs: Int,
<<<<<<< HEAD
    validationError: String?,
=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    onSetResposta: (Int, String) -> Unit,
    onSetObservacao: (Int, String) -> Unit,
    onPhotoCaptured: (Int, Uri) -> Unit,
    onSaveConcluida: () -> Unit,
    onSaveRecusada: (String) -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    var pendingItemId by remember { mutableStateOf<Int?>(null) }
    var tempUri by remember { mutableStateOf<Uri?>(null) }
    var showRecusaDialog by remember { mutableStateOf(false) }
    var motivoRecusa by remember { mutableStateOf("") }

    val cameraLauncher = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { success ->
        val itemId = pendingItemId
        val uri = tempUri
        if (success && itemId != null && uri != null) {
            onPhotoCaptured(itemId, uri)
        }
    }

    Scaffold(
        containerColor = MaterialTheme.colorScheme.background,
        topBar = {
            TopAppBar(
                title = { Text("Checklist em Campo") },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primary,
                    titleContentColor = MaterialTheme.colorScheme.onPrimary
                ),
                navigationIcon = {
                    TextButton(onClick = onBack) {
                        Text("Voltar", color = MaterialTheme.colorScheme.onPrimary)
                    }
                },
                actions = {
                    TextButton(onClick = { showRecusaDialog = true }) {
                        Text("Recusar", color = MaterialTheme.colorScheme.secondary)
                    }
                }
            )
        },
        bottomBar = {
<<<<<<< HEAD
            Surface(tonalElevation = 4.dp) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    validationError?.let {
                        Text(it, color = MaterialTheme.colorScheme.error, style = MaterialTheme.typography.bodySmall)
                    }
                    Button(
                        onClick = onSaveConcluida,
                        enabled = activePhotoJobs == 0,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(if (activePhotoJobs > 0) "Processando fotos ($activePhotoJobs)..." else "Concluir e Salvar Vistoria")
                    }
=======
            Surface(tonalElevation = 3.dp) {
                Button(
                    onClick = onSaveConcluida,
                    enabled = activePhotoJobs == 0,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp)
                ) {
                    Text(if (activePhotoJobs > 0) "Processando fotos ($activePhotoJobs)..." else "Concluir e Salvar Vistoria")
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                }
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .padding(padding)
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(itens) { item ->
                val resp = respostas[item.id] ?: ""
                val obs = observacoes[item.id] ?: ""
                val fotoPath = fotosPorItem[item.id]

<<<<<<< HEAD
                ElevatedCard(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = if (item.obrigatorio) "${item.titulo} *" else item.titulo,
                            style = MaterialTheme.typography.titleSmall
                        )

                        when (item.tipoResposta) {
                            "CONFORME_NAO_CONFORME" -> {
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    listOf("CONFORME", "NAO_CONFORME", "N/A").forEach { option ->
                                        FilterChip(
                                            selected = resp == option,
                                            onClick = { onSetResposta(item.id, option) },
                                            label = { Text(option.replace("_", " ")) }
                                        )
                                    }
                                }
                            }
                            "OPCOES" -> {
                                val options = remember(item.opcoesCustomizadas) {
                                    runCatching {
                                        Json.decodeFromString<List<String>>(item.opcoesCustomizadas ?: "[]")
                                    }.getOrDefault(emptyList())
                                }
                                if (options.isNotEmpty()) {
                                    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        options.forEach { option ->
                                            FilterChip(
                                                selected = resp == option,
                                                onClick = { onSetResposta(item.id, option) },
                                                label = { Text(option) }
                                            )
                                        }
                                    }
                                } else {
                                    OutlinedTextField(
                                        value = resp,
                                        onValueChange = { onSetResposta(item.id, it) },
                                        label = { Text("Resposta") },
                                        modifier = Modifier.fillMaxWidth()
                                    )
                                }
                            }
                            "NUMERO" -> {
                                OutlinedTextField(
                                    value = resp,
                                    onValueChange = { onSetResposta(item.id, it) },
                                    label = { Text("Valor numérico") },
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
                            else -> {
                                OutlinedTextField(
                                    value = resp,
                                    onValueChange = { onSetResposta(item.id, it) },
                                    label = { Text("Resposta") },
                                    modifier = Modifier.fillMaxWidth()
                                )
                            }
=======
                Card(modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(item.titulo, style = MaterialTheme.typography.titleSmall)

                        if (item.tipoResposta == "CONFORME_NAO_CONFORME") {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                listOf("Conforme", "Não Conforme", "N/A").forEach { option ->
                                    FilterChip(
                                        selected = resp == option,
                                        onClick = { onSetResposta(item.id, option) },
                                        label = { Text(option) }
                                    )
                                }
                            }
                        } else {
                            OutlinedTextField(
                                value = resp,
                                onValueChange = { onSetResposta(item.id, it) },
                                label = { Text("Resposta") },
                                modifier = Modifier.fillMaxWidth()
                            )
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                        }

                        OutlinedTextField(
                            value = obs,
                            onValueChange = { onSetObservacao(item.id, it) },
                            label = { Text("Observação (opcional)") },
                            modifier = Modifier.fillMaxWidth()
                        )

<<<<<<< HEAD
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
=======
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            OutlinedButton(
                                onClick = {
                                    val file = File(context.cacheDir, "raw_${item.id}_${System.currentTimeMillis()}.jpg")
                                    val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
                                    pendingItemId = item.id
                                    tempUri = uri
                                    cameraLauncher.launch(uri)
                                }
                            ) {
<<<<<<< HEAD
                                Text(
                                    when {
                                        fotoPath != null -> "Refazer Foto"
                                        item.precisaImagem -> "Tirar Foto *"
                                        else -> "Tirar Foto"
                                    }
                                )
                            }
                            if (fotoPath != null) {
                                AsyncImage(
                                    model = File(fotoPath),
                                    contentDescription = "Foto do item",
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.size(56.dp)
                                )
=======
                                Text(if (fotoPath != null) "Refazer Foto" else "Tirar Foto")
                            }
                            if (fotoPath != null) {
                                Text("Foto salva", color = MaterialTheme.colorScheme.primary)
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
                            }
                        }
                    }
                }
            }
        }
    }

    if (showRecusaDialog) {
        AlertDialog(
            onDismissRequest = { showRecusaDialog = false },
            title = { Text("Recusar Vistoria em Campo") },
            text = {
                OutlinedTextField(
                    value = motivoRecusa,
                    onValueChange = { motivoRecusa = it },
                    label = { Text("Informe o motivo da recusa") }
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        showRecusaDialog = false
                        onSaveRecusada(motivoRecusa)
                    },
                    enabled = motivoRecusa.isNotBlank()
                ) { Text("Confirmar Recusa") }
            },
            dismissButton = {
                TextButton(onClick = { showRecusaDialog = false }) { Text("Cancelar") }
            }
        )
    }
}
