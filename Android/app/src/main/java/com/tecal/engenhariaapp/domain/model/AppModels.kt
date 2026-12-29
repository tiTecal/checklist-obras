package com.tecal.engenhariaapp.domain.model

enum class ThemeMode(val key: String, val label: String) {
    SYSTEM("system", "Seguir Sistema"),
    LIGHT("light", "Claro"),
    DARK("dark", "Escuro");

    companion object {
        fun fromKey(key: String?): ThemeMode =
            entries.firstOrNull { it.key == key } ?: SYSTEM
    }
}

enum class ApiStatus(val label: String) {
    CHECKING("A verificar"),
    ONLINE("Online"),
    OFFLINE("Timeout / Offline")
}

data class ApiHealthResult(
    val status: ApiStatus,
    val latencyMs: Long? = null,
    val message: String? = null,
    val checkedAtEpochMs: Long = System.currentTimeMillis()
)

data class SyncProgressState(
    val isSyncing: Boolean = false,
    val totalItems: Int = 0,
    val processedItems: Int = 0,
    val syncedItems: Int = 0,
    val failedItems: Int = 0,
    val lastError: String? = null,
    val currentItemLabel: String? = null
)

enum class HistoryPeriodFilter(val label: String) {
    ALL("Todos"),
    TODAY("Hoje"),
    LAST_7_DAYS("7 dias"),
    PENDING_ONLY("Pendentes")
}

enum class ObraSortOrder(val label: String) {
    CODE_ASC("Código (A-Z)"),
    NAME_ASC("Nome (A-Z)"),
    PROGRESS_DESC("Maior progresso")
}
