package com.tecal.engenhariaapp.data.remote

import retrofit2.HttpException
import java.io.IOException
import java.net.ConnectException
import java.net.NoRouteToHostException
import java.net.SocketTimeoutException
import java.net.UnknownHostException

/**
 * Mapeia exceções de rede e HTTP para mensagens claras e acionáveis para o técnico em campo.
 */
object NetworkErrorMapper {

    fun toUserMessage(error: Throwable, targetUrl: String? = null): String {
        val root = unwrap(error)
        val hostInfo = targetUrl?.let { " ($it)" } ?: ""

        return when (root) {
            is ConnectException ->
                "Conexão recusada pelo servidor$hostInfo. Verifique se a API está em execução e se a porta está liberada no firewall."
            is SocketTimeoutException ->
                "Tempo esgotado ao aguardar resposta do servidor$hostInfo. Verifique a rede Wi-Fi/4G ou o endereço configurado."
            is NoRouteToHostException ->
                "Sem rota até o servidor$hostInfo. Confirme se o dispositivo está na mesma rede local ou VPN."
            is UnknownHostException ->
                "Endereço do servidor não encontrado$hostInfo. Verifique a URL configurada ou a conexão com a internet."
            is HttpException -> when (root.code()) {
                400 -> "Requisição inválida (HTTP 400). Confira os dados informados."
                401 -> "Usuário, chapa ou senha inválidos, ou sessão expirada (HTTP 401)."
                403 -> "Acesso não autorizado para este perfil (HTTP 403)."
                404 -> "Endpoint não encontrado no servidor (HTTP 404). Verifique o caminho /api/."
                in 500..599 -> "Erro interno no servidor (${root.code()}). Tente novamente em instantes."
                else -> "Falha HTTP ${root.code()}: ${root.message()}"
            }
            is IOException ->
                "Falha de comunicação de rede$hostInfo: ${root.localizedMessage ?: "verifique sua conexão"}."
            else ->
                root.localizedMessage?.takeIf { it.isNotBlank() } ?: "Erro inesperado ao comunicar com o servidor."
        }
    }

    private fun unwrap(error: Throwable): Throwable {
        var current: Throwable = error
        var depth = 0
        while (current.cause != null && current.cause !== current && depth < 5) {
            if (current is ConnectException ||
                current is SocketTimeoutException ||
                current is UnknownHostException ||
                current is NoRouteToHostException ||
                current is HttpException
            ) {
                return current
            }
            current = current.cause!!
            depth++
        }
        return current
    }
}
