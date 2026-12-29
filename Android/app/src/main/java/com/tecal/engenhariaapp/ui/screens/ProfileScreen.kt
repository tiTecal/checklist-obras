package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.Dns
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.BuildConfig
import com.tecal.engenhariaapp.data.local.UserSession
import com.tecal.engenhariaapp.domain.model.ApiHealthResult
import com.tecal.engenhariaapp.domain.model.ApiStatus
import com.tecal.engenhariaapp.domain.model.ThemeMode
import com.tecal.engenhariaapp.ui.components.AppTopBar
import com.tecal.engenhariaapp.ui.components.BadgeTone
import com.tecal.engenhariaapp.ui.components.ConfirmDialog
import com.tecal.engenhariaapp.ui.components.StatusBadge
import com.tecal.engenhariaapp.ui.components.TecalOfficialLogo
import com.tecal.engenhariaapp.ui.theme.*

@Composable
fun ProfileScreen(
    user: UserSession?,
    pendentesCount: Int,
    @Suppress("UNUSED_PARAMETER") themeMode: ThemeMode,
    baseUrl: String,
    apiHealth: ApiHealthResult,
    @Suppress("UNUSED_PARAMETER") onSelectTheme: (ThemeMode) -> Unit,
    onSaveBaseUrl: (String) -> Unit,
    onResetBaseUrl: () -> Unit,
    onTestConnection: () -> Unit,
    onLogout: () -> Unit
) {
    var urlInput by remember(baseUrl) { mutableStateOf(baseUrl) }
    var showLogoutDialog by remember { mutableStateOf(false) }

    Scaffold(
        containerColor = Color.White,
        topBar = {
            AppTopBar(
                title = "Perfil e Servidor",
                subtitle = "Conta Corporativa"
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
            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        TecalOfficialLogo(heightDp = 36)
                        HorizontalDivider(thickness = 1.dp, color = TecalBorder)

                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            val initials = remember(user?.nome) {
                                (user?.nome ?: "TE")
                                    .split(" ")
                                    .filter { it.isNotBlank() }
                                    .take(2)
                                    .joinToString("") { it.first().uppercase() }
                                    .ifEmpty { "TE" }
                            }
                            Box(
                                modifier = Modifier
                                    .size(46.dp)
                                    .clip(CircleShape)
                                    .background(TecalNavy),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = initials,
                                    style = MaterialTheme.typography.titleMedium,
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = user?.nome ?: "Utilizador",
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold,
                                    color = TecalSlate900
                                )
                                Text(
                                    text = "Usuário: ${user?.usuario ?: "-"} • Chapa: ${user?.chapa ?: "-"}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TecalSlate500
                                )
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            StatusBadge(text = user?.tipoVinculo ?: "CAMPO", tone = BadgeTone.PRIMARY)
                            if (user?.admin == true) StatusBadge(text = "Admin", tone = BadgeTone.ORANGE)
                            if (user?.aprovador == true) StatusBadge(text = "Aprovador", tone = BadgeTone.SUCCESS)
                        }
                    }
                }
            }

            item {
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = MaterialTheme.shapes.medium,
                    color = Color.White,
                    border = BorderStroke(1.dp, TecalBorder)
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Dns,
                                    contentDescription = "Configuração de servidor",
                                    tint = TecalNavy
                                )
                                Text(
                                    text = "Servidor / API",
                                    style = MaterialTheme.typography.titleSmall,
                                    fontWeight = FontWeight.Bold,
                                    color = TecalSlate900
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

                        OutlinedTextField(
                            value = urlInput,
                            onValueChange = { urlInput = it },
                            label = { Text("Base URL da API") },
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

                        apiHealth.message?.let {
                            Surface(
                                modifier = Modifier.fillMaxWidth(),
                                shape = MaterialTheme.shapes.extraSmall,
                                color = TecalSlate50,
                                border = BorderStroke(1.dp, TecalBorder)
                            ) {
                                Text(
                                    text = it,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = TecalSlate600,
                                    modifier = Modifier.padding(10.dp)
                                )
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Button(
                                onClick = { onSaveBaseUrl(urlInput) },
                                modifier = Modifier
                                    .weight(1f)
                                    .defaultMinSize(minHeight = 46.dp),
                                shape = MaterialTheme.shapes.small,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = TecalOrange,
                                    contentColor = Color.White
                                )
                            ) {
                                Text("Salvar e Testar")
                            }
                            OutlinedButton(
                                onClick = onTestConnection,
                                modifier = Modifier.defaultMinSize(minHeight = 46.dp),
                                shape = MaterialTheme.shapes.small,
                                border = BorderStroke(1.dp, TecalBorder)
                            ) {
                                Text("Testar", color = TecalSlate900)
                            }
                        }

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = "Padrão (${if (BuildConfig.DEBUG) "Debug" else "Release"}): ${BuildConfig.API_BASE_URL}",
                                style = MaterialTheme.typography.labelSmall,
                                color = TecalSlate500,
                                modifier = Modifier.weight(1f)
                            )
                            TextButton(onClick = onResetBaseUrl) {
                                Text("Restaurar", color = TecalNavy)
                            }
                        }
                    }
                }
            }

            item {
                OutlinedButton(
                    onClick = { showLogoutDialog = true },
                    modifier = Modifier
                        .fillMaxWidth()
                        .defaultMinSize(minHeight = 48.dp),
                    shape = MaterialTheme.shapes.small,
                    colors = ButtonDefaults.outlinedButtonColors(
                        contentColor = TecalError
                    ),
                    border = BorderStroke(1.dp, TecalErrorBorder)
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Logout,
                        contentDescription = "Sair da conta"
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text("Sair da Conta", fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }

    if (showLogoutDialog) {
        val extraWarning = if (pendentesCount > 0) {
            "\n\nAtenção: existem $pendentesCount vistoria(s) na fila offline que permanecerão guardadas neste aparelho até à próxima sincronização."
        } else {
            ""
        }
        ConfirmDialog(
            title = "Encerrar Sessão",
            message = "Deseja realmente sair da sua conta TECAL Engenharia?$extraWarning",
            confirmLabel = "Sair",
            isDestructive = true,
            onConfirm = {
                showLogoutDialog = false
                onLogout()
            },
            onDismiss = { showLogoutDialog = false }
        )
    }
}
