IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_subscription_id' AND object_id = OBJECT_ID('jeelakar_jb.tbl_subscription'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_subscription_id] ON [jeelakar_jb].[tbl_subscription] ([id]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_matching_bride_groom' AND object_id = OBJECT_ID('jeelakar_jb.tbl_matching'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_matching_bride_groom] ON [jeelakar_jb].[tbl_matching] ([bride], [groom]);
END
GO
