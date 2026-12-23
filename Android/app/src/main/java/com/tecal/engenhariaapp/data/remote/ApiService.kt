package com.tecal.engenhariaapp.data.remote

import okhttp3.RequestBody
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path
import retrofit2.http.Query

interface ApiService {
    @POST("auth/login")
    suspend fun login(@Body body: LoginRequest): LoginResponse

    @GET("app/version")
    suspend fun getLatestVersion(): AppVersionDto

    @GET("contratos")
    suspend fun getContratos(): List<ContratoDto>

    @GET("obras")
    suspend fun getObras(): List<ObraDto>

    @GET("modelos-checklist")
    suspend fun getModelos(): List<ModeloChecklistDto>

    @GET("categorias")
    suspend fun getCategorias(): List<CategoriaDto>

    @GET("itens")
    suspend fun getItens(): List<ItemChecklistDto>

    @GET("termos")
    suspend fun getTermos(): List<TermoSegurancaDto>

    @POST("vistorias")
    suspend fun uploadVistoria(@Body body: RequestBody): UploadVistoriaResponse

    @GET("vistorias")
    suspend fun getVistorias(@Query("status") status: String? = null): List<VistoriaResumoDto>

<<<<<<< HEAD
    @GET("vistorias/{id}")
    suspend fun getVistoriaById(@Path("id") id: Int): VistoriaDetalhadaDto

=======
>>>>>>> 5c2d431c98602240b178134b183b6c54527ff0bd
    @POST("vistorias/{id}/status")
    suspend fun updateVistoriaStatus(
        @Path("id") id: Int,
        @Body body: UpdateVistoriaStatusRequest
    ): VistoriaResumoDto

    @POST("auditoria/unauthorized")
    suspend fun reportUnauthorized(@Body body: UnauthorizedAuditRequest)
}
