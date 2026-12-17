IF COL_LENGTH('jeelakar_jb.tbl_consultants', 'PasswordHash') IS NULL
BEGIN
    ALTER TABLE [jeelakar_jb].[tbl_consultants]
    ADD [PasswordHash] NVARCHAR(255) NULL;
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_pending' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_pending]
    ON [jeelakar_jb].[tbl_profiles] ([activation], [verification], [suspend])
    INCLUDE ([id], [sn], [name], [gender], [cell1], [email1], [cd], [photo]);
END
GO
