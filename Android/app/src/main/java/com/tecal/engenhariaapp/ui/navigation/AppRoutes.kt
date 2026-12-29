package com.tecal.engenhariaapp.ui.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Column
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Assignment
import androidx.compose.material.icons.filled.History
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.navigation.NavController
import androidx.navigation.NavGraph.Companion.findStartDestination
import com.tecal.engenhariaapp.ui.theme.TecalBorder
import com.tecal.engenhariaapp.ui.theme.TecalOrange
import com.tecal.engenhariaapp.ui.theme.TecalSlate100
import com.tecal.engenhariaapp.ui.theme.TecalSlate500
import com.tecal.engenhariaapp.ui.theme.TecalSlate900

sealed class AppRoute(val route: String) {
    data object Login : AppRoute("login")
    data object Guards : AppRoute("guards")
    data object ChecklistForm : AppRoute("checklist")
    data object Revisao : AppRoute("revisao")
}

enum class MainTab(
    val route: String,
    val label: String,
    val icon: ImageVector
) {
    DASHBOARD("tab_dashboard", "Início", Icons.Default.Home),
    CHECKLISTS("tab_checklists", "Checklists", Icons.AutoMirrored.Filled.Assignment),
    HISTORY("tab_history", "Histórico", Icons.Default.History),
    PROFILE("tab_profile", "Perfil", Icons.Default.Person);

    companion object {
        val routes: Set<String> = entries.map { it.route }.toSet()
    }
}

@Composable
fun TecalBottomNavBar(
    currentRoute: String?,
    pendentesCount: Int,
    onSelectTab: (MainTab) -> Unit
) {
    Column(modifier = Modifier.background(Color.White)) {
        HorizontalDivider(thickness = 1.dp, color = TecalBorder)
        NavigationBar(
            containerColor = Color.White,
            tonalElevation = 0.dp
        ) {
            MainTab.entries.forEach { tab ->
                val selected = currentRoute == tab.route
                NavigationBarItem(
                    selected = selected,
                    onClick = { onSelectTab(tab) },
                    icon = {
                        if (tab == MainTab.HISTORY && pendentesCount > 0) {
                            BadgedBox(
                                badge = {
                                    Badge(
                                        containerColor = TecalOrange,
                                        contentColor = Color.White
                                    ) {
                                        Text(if (pendentesCount > 99) "99+" else pendentesCount.toString())
                                    }
                                }
                            ) {
                                Icon(
                                    imageVector = tab.icon,
                                    contentDescription = tab.label
                                )
                            }
                        } else {
                            Icon(
                                imageVector = tab.icon,
                                contentDescription = tab.label
                            )
                        }
                    },
                    label = {
                        Text(
                            text = tab.label,
                            style = MaterialTheme.typography.labelSmall,
                            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                        )
                    },
                    colors = NavigationBarItemDefaults.colors(
                        selectedIconColor = TecalSlate900,
                        selectedTextColor = TecalSlate900,
                        indicatorColor = TecalSlate100,
                        unselectedIconColor = TecalSlate500,
                        unselectedTextColor = TecalSlate500
                    )
                )
            }
        }
    }
}

fun NavController.navigateToMainTab(tab: MainTab) {
    navigate(tab.route) {
        popUpTo(graph.findStartDestination().id) {
            saveState = true
        }
        launchSingleTop = true
        restoreState = true
    }
}
