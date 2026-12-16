BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[filiais] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(150) NOT NULL,
    [ativo] BIT NOT NULL CONSTRAINT [filiais_ativo_df] DEFAULT 1,
    CONSTRAINT [filiais_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[contratos] (
    [id] INT NOT NULL IDENTITY(1,1),
    [numero_contrato] NVARCHAR(80) NOT NULL,
    [razao_social] NVARCHAR(200) NOT NULL,
    [cnpj] NVARCHAR(20) NOT NULL,
    [responsavel] NVARCHAR(150),
    [latitude] FLOAT(53) NOT NULL,
    [longitude] FLOAT(53) NOT NULL,
    [raio_metros] INT NOT NULL CONSTRAINT [contratos_raio_metros_df] DEFAULT 200,
    [ativo] BIT NOT NULL CONSTRAINT [contratos_ativo_df] DEFAULT 1,
    CONSTRAINT [contratos_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [contratos_numero_contrato_key] UNIQUE NONCLUSTERED ([numero_contrato])
);

-- CreateTable
CREATE TABLE [dbo].[usuarios] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(150) NOT NULL,
    [usuario] NVARCHAR(80) NOT NULL,
    [chapa] NVARCHAR(40),
    [senha_hash] NVARCHAR(255) NOT NULL,
    [tipo_vinculo] NVARCHAR(20) NOT NULL CONSTRAINT [usuarios_tipo_vinculo_df] DEFAULT 'INTERNO',
    [contrato_id] INT,
    [admin] BIT NOT NULL CONSTRAINT [usuarios_admin_df] DEFAULT 0,
    [aprovador] BIT NOT NULL CONSTRAINT [usuarios_aprovador_df] DEFAULT 0,
    [sesmt] BIT NOT NULL CONSTRAINT [usuarios_sesmt_df] DEFAULT 0,
    [relatorio] BIT NOT NULL CONSTRAINT [usuarios_relatorio_df] DEFAULT 0,
    [ativo] BIT NOT NULL CONSTRAINT [usuarios_ativo_df] DEFAULT 1,
    CONSTRAINT [usuarios_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [usuarios_usuario_key] UNIQUE NONCLUSTERED ([usuario]),
    CONSTRAINT [usuarios_chapa_key] UNIQUE NONCLUSTERED ([chapa])
);

-- CreateTable
CREATE TABLE [dbo].[emails_notificacao] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(150) NOT NULL,
    [email] NVARCHAR(200) NOT NULL,
    [ativo] BIT NOT NULL CONSTRAINT [emails_notificacao_ativo_df] DEFAULT 1,
    CONSTRAINT [emails_notificacao_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [emails_notificacao_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[qualificacoes] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(120) NOT NULL,
    [descricao] NVARCHAR(500),
    [ativo] BIT NOT NULL CONSTRAINT [qualificacoes_ativo_df] DEFAULT 1,
    CONSTRAINT [qualificacoes_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[usuario_qualificacoes] (
    [usuario_id] INT NOT NULL,
    [qualificacao_id] INT NOT NULL,
    [data_validade] DATETIME2 NOT NULL,
    CONSTRAINT [usuario_qualificacoes_pkey] PRIMARY KEY CLUSTERED ([usuario_id],[qualificacao_id])
);

-- CreateTable
CREATE TABLE [dbo].[termos_seguranca] (
    [id] INT NOT NULL IDENTITY(1,1),
    [titulo] NVARCHAR(200) NOT NULL,
    [conteudo] NVARCHAR(max) NOT NULL,
    [ativo] BIT NOT NULL CONSTRAINT [termos_seguranca_ativo_df] DEFAULT 1,
    CONSTRAINT [termos_seguranca_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[tipos_obra] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(150) NOT NULL,
    [descricao] NVARCHAR(500),
    [ativo] BIT NOT NULL CONSTRAINT [tipos_obra_ativo_df] DEFAULT 1,
    CONSTRAINT [tipos_obra_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[tipo_obra_modelos] (
    [tipo_obra_id] INT NOT NULL,
    [modelo_checklist_id] INT NOT NULL,
    [nome_etapa_padrao] NVARCHAR(150) NOT NULL,
    [ordem] INT NOT NULL CONSTRAINT [tipo_obra_modelos_ordem_df] DEFAULT 1,
    CONSTRAINT [tipo_obra_modelos_pkey] PRIMARY KEY CLUSTERED ([tipo_obra_id],[modelo_checklist_id])
);

-- CreateTable
CREATE TABLE [dbo].[tipo_obra_qualificacoes] (
    [tipo_obra_id] INT NOT NULL,
    [qualificacao_id] INT NOT NULL,
    CONSTRAINT [tipo_obra_qualificacoes_pkey] PRIMARY KEY CLUSTERED ([tipo_obra_id],[qualificacao_id])
);

-- CreateTable
CREATE TABLE [dbo].[tipo_obra_termos] (
    [tipo_obra_id] INT NOT NULL,
    [termo_id] INT NOT NULL,
    CONSTRAINT [tipo_obra_termos_pkey] PRIMARY KEY CLUSTERED ([tipo_obra_id],[termo_id])
);

-- CreateTable
CREATE TABLE [dbo].[obras] (
    [id] INT NOT NULL IDENTITY(1,1),
    [codigo] NVARCHAR(60) NOT NULL,
    [nome] NVARCHAR(200) NOT NULL,
    [filial_id] INT NOT NULL,
    [contrato_id] INT NOT NULL,
    [localizacao] NVARCHAR(255),
    [status] NVARCHAR(20) NOT NULL CONSTRAINT [obras_status_df] DEFAULT 'RASCUNHO',
    [versao] INT NOT NULL CONSTRAINT [obras_versao_df] DEFAULT 1,
    [obra_origem_id] INT,
    [ativo] BIT NOT NULL CONSTRAINT [obras_ativo_df] DEFAULT 1,
    CONSTRAINT [obras_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[obra_tipos] (
    [obra_id] INT NOT NULL,
    [tipo_obra_id] INT NOT NULL,
    CONSTRAINT [obra_tipos_pkey] PRIMARY KEY CLUSTERED ([obra_id],[tipo_obra_id])
);

-- CreateTable
CREATE TABLE [dbo].[etapas_obra] (
    [id] INT NOT NULL IDENTITY(1,1),
    [obra_id] INT NOT NULL,
    [tipo_obra_id] INT,
    [nome] NVARCHAR(150) NOT NULL,
    [ordem] INT NOT NULL CONSTRAINT [etapas_obra_ordem_df] DEFAULT 1,
    [modelo_checklist_id] INT NOT NULL,
    [ativo] BIT NOT NULL CONSTRAINT [etapas_obra_ativo_df] DEFAULT 1,
    CONSTRAINT [etapas_obra_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[obra_qualificacoes] (
    [obra_id] INT NOT NULL,
    [qualificacao_id] INT NOT NULL,
    CONSTRAINT [obra_qualificacoes_pkey] PRIMARY KEY CLUSTERED ([obra_id],[qualificacao_id])
);

-- CreateTable
CREATE TABLE [dbo].[obra_termos] (
    [obra_id] INT NOT NULL,
    [termo_id] INT NOT NULL,
    CONSTRAINT [obra_termos_pkey] PRIMARY KEY CLUSTERED ([obra_id],[termo_id])
);

-- CreateTable
CREATE TABLE [dbo].[obra_usuarios_aprovadores] (
    [obra_id] INT NOT NULL,
    [usuario_id] INT NOT NULL,
    CONSTRAINT [obra_usuarios_aprovadores_pkey] PRIMARY KEY CLUSTERED ([obra_id],[usuario_id])
);

-- CreateTable
CREATE TABLE [dbo].[categorias] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(120) NOT NULL,
    [ativo] BIT NOT NULL CONSTRAINT [categorias_ativo_df] DEFAULT 1,
    CONSTRAINT [categorias_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[itens_checklist] (
    [id] INT NOT NULL IDENTITY(1,1),
    [categoria_id] INT NOT NULL,
    [titulo] NVARCHAR(300) NOT NULL,
    [tipo_resposta] NVARCHAR(40) NOT NULL,
    [precisa_imagem] BIT NOT NULL CONSTRAINT [itens_checklist_precisa_imagem_df] DEFAULT 0,
    [opcoes_customizadas] NVARCHAR(max),
    [ativo] BIT NOT NULL CONSTRAINT [itens_checklist_ativo_df] DEFAULT 1,
    CONSTRAINT [itens_checklist_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[modelos_checklist] (
    [id] INT NOT NULL IDENTITY(1,1),
    [nome] NVARCHAR(150) NOT NULL,
    [status] NVARCHAR(20) NOT NULL CONSTRAINT [modelos_checklist_status_df] DEFAULT 'RASCUNHO',
    [versao] INT NOT NULL CONSTRAINT [modelos_checklist_versao_df] DEFAULT 1,
    [modelo_origem_id] INT,
    [ativo] BIT NOT NULL CONSTRAINT [modelos_checklist_ativo_df] DEFAULT 1,
    CONSTRAINT [modelos_checklist_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[modelo_itens] (
    [modelo_id] INT NOT NULL,
    [item_id] INT NOT NULL,
    [ordem] INT NOT NULL CONSTRAINT [modelo_itens_ordem_df] DEFAULT 1,
    [obrigatorio] BIT NOT NULL CONSTRAINT [modelo_itens_obrigatorio_df] DEFAULT 1,
    CONSTRAINT [modelo_itens_pkey] PRIMARY KEY CLUSTERED ([modelo_id],[item_id])
);

-- CreateTable
CREATE TABLE [dbo].[vistorias] (
    [id] INT NOT NULL IDENTITY(1,1),
    [uuid] NVARCHAR(64) NOT NULL,
    [obra_id] INT NOT NULL,
    [obra_codigo] NVARCHAR(60) NOT NULL,
    [etapa_id] INT NOT NULL,
    [medicao_ref] NVARCHAR(100),
    [usuario_id] INT NOT NULL,
    [modelo_checklist_id] INT NOT NULL,
    [status] NVARCHAR(20) NOT NULL CONSTRAINT [vistorias_status_df] DEFAULT 'CONCLUIDA',
    [motivo_recusa] NVARCHAR(max),
    [motivo_reprovacao] NVARCHAR(max),
    [latitude] FLOAT(53),
    [longitude] FLOAT(53),
    [distancia_contrato_metros] FLOAT(53),
    [fora_perimetro] BIT NOT NULL CONSTRAINT [vistorias_fora_perimetro_df] DEFAULT 0,
    [data_vistoria] DATETIME2 NOT NULL CONSTRAINT [vistorias_data_vistoria_df] DEFAULT CURRENT_TIMESTAMP,
    [revisado_por] INT,
    [data_revisao] DATETIME2,
    CONSTRAINT [vistorias_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [vistorias_uuid_key] UNIQUE NONCLUSTERED ([uuid])
);

-- CreateTable
CREATE TABLE [dbo].[respostas_vistoria] (
    [id] INT NOT NULL IDENTITY(1,1),
    [vistoria_id] INT NOT NULL,
    [item_id] INT NOT NULL,
    [resposta] NVARCHAR(500) NOT NULL,
    [observacao] NVARCHAR(max),
    CONSTRAINT [respostas_vistoria_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[imagens_vistoria] (
    [id] INT NOT NULL IDENTITY(1,1),
    [vistoria_id] INT NOT NULL,
    [item_id] INT,
    [base64] NVARCHAR(max) NOT NULL,
    [type] NVARCHAR(40) NOT NULL CONSTRAINT [imagens_vistoria_type_df] DEFAULT 'image/webp',
    [descricao] NVARCHAR(300),
    CONSTRAINT [imagens_vistoria_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[logs_auditoria] (
    [id] INT NOT NULL IDENTITY(1,1),
    [usuario_id] INT,
    [acao] NVARCHAR(80) NOT NULL,
    [tabela] NVARCHAR(80) NOT NULL,
    [registro_id] NVARCHAR(80),
    [dados_antigos] NVARCHAR(max),
    [dados_novos] NVARCHAR(max),
    [created_at] DATETIME2 NOT NULL CONSTRAINT [logs_auditoria_created_at_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [logs_auditoria_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[usuarios] ADD CONSTRAINT [usuarios_contrato_id_fkey] FOREIGN KEY ([contrato_id]) REFERENCES [dbo].[contratos]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[usuario_qualificacoes] ADD CONSTRAINT [usuario_qualificacoes_usuario_id_fkey] FOREIGN KEY ([usuario_id]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[usuario_qualificacoes] ADD CONSTRAINT [usuario_qualificacoes_qualificacao_id_fkey] FOREIGN KEY ([qualificacao_id]) REFERENCES [dbo].[qualificacoes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_modelos] ADD CONSTRAINT [tipo_obra_modelos_tipo_obra_id_fkey] FOREIGN KEY ([tipo_obra_id]) REFERENCES [dbo].[tipos_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_modelos] ADD CONSTRAINT [tipo_obra_modelos_modelo_checklist_id_fkey] FOREIGN KEY ([modelo_checklist_id]) REFERENCES [dbo].[modelos_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_qualificacoes] ADD CONSTRAINT [tipo_obra_qualificacoes_tipo_obra_id_fkey] FOREIGN KEY ([tipo_obra_id]) REFERENCES [dbo].[tipos_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_qualificacoes] ADD CONSTRAINT [tipo_obra_qualificacoes_qualificacao_id_fkey] FOREIGN KEY ([qualificacao_id]) REFERENCES [dbo].[qualificacoes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_termos] ADD CONSTRAINT [tipo_obra_termos_tipo_obra_id_fkey] FOREIGN KEY ([tipo_obra_id]) REFERENCES [dbo].[tipos_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[tipo_obra_termos] ADD CONSTRAINT [tipo_obra_termos_termo_id_fkey] FOREIGN KEY ([termo_id]) REFERENCES [dbo].[termos_seguranca]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obras] ADD CONSTRAINT [obras_filial_id_fkey] FOREIGN KEY ([filial_id]) REFERENCES [dbo].[filiais]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obras] ADD CONSTRAINT [obras_contrato_id_fkey] FOREIGN KEY ([contrato_id]) REFERENCES [dbo].[contratos]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obras] ADD CONSTRAINT [obras_obra_origem_id_fkey] FOREIGN KEY ([obra_origem_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_tipos] ADD CONSTRAINT [obra_tipos_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_tipos] ADD CONSTRAINT [obra_tipos_tipo_obra_id_fkey] FOREIGN KEY ([tipo_obra_id]) REFERENCES [dbo].[tipos_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[etapas_obra] ADD CONSTRAINT [etapas_obra_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[etapas_obra] ADD CONSTRAINT [etapas_obra_tipo_obra_id_fkey] FOREIGN KEY ([tipo_obra_id]) REFERENCES [dbo].[tipos_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[etapas_obra] ADD CONSTRAINT [etapas_obra_modelo_checklist_id_fkey] FOREIGN KEY ([modelo_checklist_id]) REFERENCES [dbo].[modelos_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_qualificacoes] ADD CONSTRAINT [obra_qualificacoes_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_qualificacoes] ADD CONSTRAINT [obra_qualificacoes_qualificacao_id_fkey] FOREIGN KEY ([qualificacao_id]) REFERENCES [dbo].[qualificacoes]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_termos] ADD CONSTRAINT [obra_termos_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_termos] ADD CONSTRAINT [obra_termos_termo_id_fkey] FOREIGN KEY ([termo_id]) REFERENCES [dbo].[termos_seguranca]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_usuarios_aprovadores] ADD CONSTRAINT [obra_usuarios_aprovadores_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[obra_usuarios_aprovadores] ADD CONSTRAINT [obra_usuarios_aprovadores_usuario_id_fkey] FOREIGN KEY ([usuario_id]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[itens_checklist] ADD CONSTRAINT [itens_checklist_categoria_id_fkey] FOREIGN KEY ([categoria_id]) REFERENCES [dbo].[categorias]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[modelos_checklist] ADD CONSTRAINT [modelos_checklist_modelo_origem_id_fkey] FOREIGN KEY ([modelo_origem_id]) REFERENCES [dbo].[modelos_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[modelo_itens] ADD CONSTRAINT [modelo_itens_modelo_id_fkey] FOREIGN KEY ([modelo_id]) REFERENCES [dbo].[modelos_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[modelo_itens] ADD CONSTRAINT [modelo_itens_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[itens_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[vistorias] ADD CONSTRAINT [vistorias_obra_id_fkey] FOREIGN KEY ([obra_id]) REFERENCES [dbo].[obras]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[vistorias] ADD CONSTRAINT [vistorias_etapa_id_fkey] FOREIGN KEY ([etapa_id]) REFERENCES [dbo].[etapas_obra]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[vistorias] ADD CONSTRAINT [vistorias_usuario_id_fkey] FOREIGN KEY ([usuario_id]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[vistorias] ADD CONSTRAINT [vistorias_revisado_por_fkey] FOREIGN KEY ([revisado_por]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[vistorias] ADD CONSTRAINT [vistorias_modelo_checklist_id_fkey] FOREIGN KEY ([modelo_checklist_id]) REFERENCES [dbo].[modelos_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[respostas_vistoria] ADD CONSTRAINT [respostas_vistoria_vistoria_id_fkey] FOREIGN KEY ([vistoria_id]) REFERENCES [dbo].[vistorias]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[respostas_vistoria] ADD CONSTRAINT [respostas_vistoria_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[itens_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[imagens_vistoria] ADD CONSTRAINT [imagens_vistoria_vistoria_id_fkey] FOREIGN KEY ([vistoria_id]) REFERENCES [dbo].[vistorias]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[imagens_vistoria] ADD CONSTRAINT [imagens_vistoria_item_id_fkey] FOREIGN KEY ([item_id]) REFERENCES [dbo].[itens_checklist]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[logs_auditoria] ADD CONSTRAINT [logs_auditoria_usuario_id_fkey] FOREIGN KEY ([usuario_id]) REFERENCES [dbo].[usuarios]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
