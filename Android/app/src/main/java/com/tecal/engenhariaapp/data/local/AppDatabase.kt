package com.tecal.engenhariaapp.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase

@Database(
    entities = [
        LocalContrato::class,
        LocalObra::class,
        LocalEtapaObra::class,
        LocalModeloChecklist::class,
        LocalCategoria::class,
        LocalItemChecklist::class,
        LocalModeloItem::class,
        LocalTermoSeguranca::class,
        LocalObraTermoCrossRef::class,
        LocalObraQualificacaoCrossRef::class,
        LocalUsuario::class,
        LocalVistoria::class,
        LocalResposta::class,
        LocalVistoriaImagem::class
    ],
    version = 1,
    exportSchema = true
)
abstract class AppDatabase : RoomDatabase() {
    abstract fun catalogoDao(): CatalogoDao
    abstract fun vistoriaDao(): VistoriaDao

    companion object {
        @Volatile
        private var INSTANCE: AppDatabase? = null

        fun getInstance(context: Context): AppDatabase {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: Room.databaseBuilder(
                    context.applicationContext,
                    AppDatabase::class.java,
                    "engenharia_database"
                )
                    // Nunca usar fallbackToDestructiveMigration() para proteger vistorias offline pendentes
                    .build()
                    .also { INSTANCE = it }
            }
        }
    }
}
