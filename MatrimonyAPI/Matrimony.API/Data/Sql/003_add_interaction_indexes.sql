IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_shortlisted_id' AND object_id = OBJECT_ID('jeelakar_jb.tbl_shortlisted'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_shortlisted_id] ON [jeelakar_jb].[tbl_shortlisted] ([id], [idAct], [clientAct]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_viewed_id' AND object_id = OBJECT_ID('jeelakar_jb.tbl_viewed'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_viewed_id] ON [jeelakar_jb].[tbl_viewed] ([id], [lcd] DESC);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_history_id_client' AND object_id = OBJECT_ID('jeelakar_jb.tbl_history'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_history_id_client] ON [jeelakar_jb].[tbl_history] ([id], [client], [ei]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_history_client_ei' AND object_id = OBJECT_ID('jeelakar_jb.tbl_history'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_history_client_ei] ON [jeelakar_jb].[tbl_history] ([client], [ei], [conclusion]);
END
GO
