package com.tecal.engenhariaapp.ui.screens

import android.Manifest
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.core.content.FileProvider
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import coil.compose.AsyncImage
import com.tecal.engenhariaapp.data.local.ItemChecklistComObrigatorio
import com.tecal.engenhariaapp.ui.components.AppTopBar
import com.tecal.engenhariaapp.ui.theme.*
import com.tecal.engenhariaapp.util.PermissionHelper
import com.tecal.engenhariaapp.util.PermissionState
import kotlinx.serialization.json.Json
import java.io.File

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ChecklistFormScreen(
    itens: List<ItemChecklistComObrigatorio>,
    respostas: Map<Int, String>,
    observacoes: Map<Int, String>,
    fotosPorItem: Map<Int, String>,
    activePhotoJobs: Int,
    validationError: String?,
    onSetResposta: (Int, String) -> Unit,
    onSetObservacao: (Int, String) -> Unit,
    onPhotoCaptured: (Int, Uri) -> Unit,
    onSaveConcluida: () -> Unit,
    onSaveRecusada: (String) -> Unit,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val lifecycleOwner = LocalLifecycleOwner.current

    var pendingItemId by remember { mutableStateOf<Int?>(null) }
    var tempUri by remember { mutableStateOf<Uri?>(null) }
    var showRecusaDialog by remember { mutableStateOf(false) }
    var motivoRecusa by remember { mutableStateOf("") }

    var cameraRequestedBefore by remember { mutableStateOf(false) }
    var cameraPermState by remember {
        mutableStateOf(
            if (PermissionHelper.hasCameraPermission(context)) PermissionState.GRANTED
            else PermissionState.DENIED_CAN_ASK
        )
    }

    // Recheca permissão da câmera ao retornar das Configurações
    DisposableEffect(lifecycleOwner) {
        val observer = LifecycleEventObserver { _, event ->
            if (event == Lifecycle.Event.ON_RESUME) {
                cameraPermState = if (PermissionHelper.hasCameraPermission(context)) {
                    PermissionState.GRANTED
                } else {
                    PermissionHelper.resolvePermissionState(
                        context,
                        Manifest.permission.CAMERA,
                        cameraRequestedBefore
                    )
                }
            }
        }
        lifecycleOwner.lifecycle.addObserver(observer)
        onDispose { lifecycleOwner.lifecycle.removeObserver(observer) }
    }

    val cameraLauncher = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { success ->
        val itemId = pendingItemId
        val uri = tempUri
        if (success && itemId != null && uri != null) {
            onPhotoCaptured(itemId, uri)
        }
    }

    val launchCameraForItem = { itemId: Int ->
        val file = File(context.cacheDir, "raw_${itemId}_${System.currentTimeMillis()}.jpg")
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", file)
        pendingItemId = itemId
        tempUri = uri
        cameraLauncher.launch(uri)
    }

    val cameraPermissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { granted ->
        cameraRequestedBefore = true
        if (granted) {
            cameraPermState = PermissionState.GRANTED
            pendingItemId?.let { launchCameraForItem(it) }
        } else {
            cameraPermState = PermissionHelper.resolvePermissionState(
                context,
                Manifest.permission.CAMERA,
                wasRequestedBefore = true
            )
        }
    }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Checklist em Campo",
                subtitle = "${itens.size} item(ns)",
                showLogo = false,
                onBack = onBack,
                actions = {
                    TextButton(onClick = { showRecusaDialog = true }) {
                        Text("Recusar", color = TecalOrange, fontWeight = FontWeight.SemiBold)
                    }
                }
            )
        },
        bottomBar = {
            Surface(color = Color.White) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    HorizontalDivider(thickness = 1.dp, color = TecalBorder)
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        validationError?.let {
                            Text(it, color = TecalError, style = MaterialTheme.typography.bodySmall)
                        }
                        Button(
                            onClick = onSaveConcluida,
                            enabled = activePhotoJobs == 0,
                            modifier = Modifier
                                .fillMaxWidth()
                                .defaultMinSize(minHeight = 48.dp),
                            shape = MaterialTheme.shapes.small,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = TecalOrange,
                                contentColor = Color.White
                            )
                        ) {
                            Text(
                                text = if (activePhotoJobs > 0) "Processando fotos ($activePhotoJobs)..." else "Concluir e Salvar Vistoria",
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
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
            if (cameraPermState != PermissionState.GRANTED && cameraRequestedBefore) {
                item {
                    val isPermanent = cameraPermState == PermissionState.PERMANENTLY_DENIED
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = MaterialTheme.shapes.medium,
                        color = TecalErrorLight,
                        border = BorderStroke(1.dp, TecalErrorBorder)
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Text(
                                text = if (isPermanent) {
                                    "Permissão de câmera bloqueada nas configurações."
                                } else {
                                    "Permissão de câmera necessária para anexar fotos."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = TecalError,
                                fontWeight = FontWeight.SemiBold
                            )
                            Button(
                                onClick = {
                                    if (isPermanent) {
                                        PermissionHelper.openAppSettings(context)
                                    } else {
                                        cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                                    }
                                },
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = TecalOrange,
                                    contentColor = Color.White
                                ),
                                shape = MaterialTheme.shapes.small
                            ) {
                                Text(if (isPermanent) "Abrir Configurações" else "Tentar novamente")
                            }
                        }
                    }
                }
            }

            items(itens) { item ->
                val resp = respostas[item.id] ?: ""
                val obs = observacoes[item.id] ?: ""
                val fotoPath = fotosPorItem[item.id]

                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(
                            text = if (item.obrigatorio) "${item.titulo} *" else item.titulo,
                            style = MaterialTheme.typography.titleSmall,
                            fontWeight = FontWeight.SemiBold,
                            color = TecalSlate900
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
                        }

                        OutlinedTextField(
                            value = obs,
                            onValueChange = { onSetObservacao(item.id, it) },
                            label = { Text("Observação (opcional)") },
                            modifier = Modifier.fillMaxWidth()
                        )

                        Row(
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            OutlinedButton(
                                onClick = {
                                    if (PermissionHelper.hasCameraPermission(context)) {
                                        launchCameraForItem(item.id)
                                    } else {
                                        pendingItemId = item.id
                                        cameraRequestedBefore = true
                                        cameraPermissionLauncher.launch(Manifest.permission.CAMERA)
                                    }
                                },
                                shape = MaterialTheme.shapes.small,
                                border = BorderStroke(1.dp, TecalBorder)
                            ) {
                                Text(
                                    text = when {
                                        fotoPath != null -> "Refazer Foto"
                                        item.precisaImagem -> "Tirar Foto *"
                                        else -> "Tirar Foto"
                                    },
                                    color = TecalSlate900
                                )
                            }
                            if (fotoPath != null) {
                                AsyncImage(
                                    model = File(fotoPath),
                                    contentDescription = "Foto do item",
                                    contentScale = ContentScale.Crop,
                                    modifier = Modifier.size(56.dp)
                                )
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
            containerColor = Color.White,
            title = { Text("Recusar Vistoria em Campo", color = TecalSlate900) },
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
                    enabled = motivoRecusa.isNotBlank(),
                    colors = ButtonDefaults.buttonColors(containerColor = TecalOrange, contentColor = Color.White)
                ) { Text("Confirmar Recusa") }
            },
            dismissButton = {
                TextButton(onClick = { showRecusaDialog = false }) { Text("Cancelar", color = TecalSlate600) }
            }
        )
    }
}
