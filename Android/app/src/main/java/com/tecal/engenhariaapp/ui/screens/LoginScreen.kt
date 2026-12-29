package com.tecal.engenhariaapp.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Lock
import androidx.compose.material.icons.filled.NetworkCheck
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material.icons.filled.VisibilityOff
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.tecal.engenhariaapp.domain.model.ApiHealthResult
import com.tecal.engenhariaapp.domain.model.ApiStatus
import com.tecal.engenhariaapp.ui.components.BadgeTone
import com.tecal.engenhariaapp.ui.components.ErrorRetryBanner
import com.tecal.engenhariaapp.ui.components.StatusBadge
import com.tecal.engenhariaapp.ui.components.TecalOfficialLogo
import com.tecal.engenhariaapp.ui.theme.*
import com.tecal.engenhariaapp.ui.viewmodel.AuthUiState

@Composable
fun LoginScreen(
    state: AuthUiState,
    currentBaseUrl: String,
    apiHealth: ApiHealthResult,
    onLogin: (String, String) -> Unit,
    onTestConnection: () -> Unit,
    onDismissError: () -> Unit
) {
    var identificador by remember { mutableStateOf("") }
    var senha by remember { mutableStateOf("") }
    var passwordVisible by remember { mutableStateOf(false) }
    var localValidationError by remember { mutableStateOf<String?>(null) }

    val submitLogin = {
        when {
            identificador.isBlank() -> localValidationError = "Informe seu usuário ou chapa."
            senha.isBlank() -> localValidationError = "Informe sua senha."
            else -> {
                localValidationError = null
                onLogin(identificador.trim(), senha)
            }
        }
    }

    Surface(
        modifier = Modifier.fillMaxSize(),
        color = Color.White
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 28.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                modifier = Modifier.fillMaxWidth(),
                shape = MaterialTheme.shapes.large,
                color = Color.White,
                border = BorderStroke(1.dp, TecalBorder)
            ) {
                Column(modifier = Modifier.fillMaxWidth()) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(5.dp)
                            .background(
                                Brush.horizontalGradient(
                                    listOf(TecalNavy, TecalOrange)
                                )
                            )
                    )

                    Column(
                        modifier = Modifier.padding(24.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            TecalOfficialLogo(
                                modifier = Modifier.fillMaxWidth(),
                                heightDp = 64
                            )
                            Text(
                                text = "Checklists de Obras e Contratos",
                                style = MaterialTheme.typography.bodySmall,
                                color = TecalSlate500,
                                textAlign = TextAlign.Center
                            )
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "Usuário ou Chapa",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = TecalSlate600
                            )
                            OutlinedTextField(
                                value = identificador,
                                onValueChange = {
                                    identificador = it
                                    localValidationError = null
                                },
                                placeholder = { Text("admin", color = TecalSlate500) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Default.Person,
                                        contentDescription = "Usuário ou Chapa",
                                        tint = TecalSlate500
                                    )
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
                        }

                        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                            Text(
                                text = "Senha",
                                style = MaterialTheme.typography.labelMedium,
                                fontWeight = FontWeight.SemiBold,
                                color = TecalSlate600
                            )
                            OutlinedTextField(
                                value = senha,
                                onValueChange = {
                                    senha = it
                                    localValidationError = null
                                },
                                placeholder = { Text("••••••", color = TecalSlate500) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Default.Lock,
                                        contentDescription = "Senha",
                                        tint = TecalSlate500
                                    )
                                },
                                trailingIcon = {
                                    IconButton(onClick = { passwordVisible = !passwordVisible }) {
                                        Icon(
                                            imageVector = if (passwordVisible) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                            contentDescription = if (passwordVisible) "Ocultar senha" else "Mostrar senha",
                                            tint = TecalSlate500
                                        )
                                    }
                                },
                                visualTransformation = if (passwordVisible) VisualTransformation.None else PasswordVisualTransformation(),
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
                        }

                        val activeError = localValidationError ?: state.error
                        if (!activeError.isNullOrBlank()) {
                            ErrorRetryBanner(
                                message = activeError,
                                onRetry = if (state.error != null) { { submitLogin() } } else null,
                                onDismiss = {
                                    localValidationError = null
                                    onDismissError()
                                }
                            )
                        }

                        Button(
                            onClick = submitLogin,
                            enabled = !state.loading,
                            modifier = Modifier
                                .fillMaxWidth()
                                .defaultMinSize(minHeight = 46.dp),
                            shape = MaterialTheme.shapes.small,
                            colors = ButtonDefaults.buttonColors(
                                containerColor = TecalNavy,
                                contentColor = Color.White
                            )
                        ) {
                            Text(
                                text = if (state.loading) "Entrando..." else "Entrar no Painel",
                                fontWeight = FontWeight.SemiBold
                            )
                        }

                        HorizontalDivider(thickness = 1.dp, color = TecalBorder)

                        Surface(
                            modifier = Modifier.fillMaxWidth(),
                            shape = MaterialTheme.shapes.small,
                            color = TecalSlate50,
                            border = BorderStroke(1.dp, TecalBorder)
                        ) {
                            Column(
                                modifier = Modifier.padding(10.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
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
                                    TextButton(
                                        onClick = onTestConnection,
                                        contentPadding = PaddingValues(horizontal = 8.dp, vertical = 2.dp)
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.NetworkCheck,
                                            contentDescription = "Testar conexão",
                                            tint = TecalOrange,
                                            modifier = Modifier.size(16.dp)
                                        )
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text(
                                            text = "Testar conexão",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = TecalOrange,
                                            fontWeight = FontWeight.SemiBold
                                        )
                                    }
                                }
                                Text(
                                    text = "$currentBaseUrl • ${apiHealth.message ?: ""}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = TecalSlate500
                                )
                            }
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))
            Text(
                text = "TECAL Engenharia • Gestão Técnica e Auditoria de Campo",
                style = MaterialTheme.typography.labelSmall,
                color = TecalSlate500,
                textAlign = TextAlign.Center
            )
        }
    }
}
