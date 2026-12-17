IF COL_LENGTH('jeelakar_jb.tbl_profiles', 'PasswordHash') IS NULL
BEGIN
    ALTER TABLE [jeelakar_jb].[tbl_profiles]
    ADD [PasswordHash] NVARCHAR(255) NULL;
END
GO

IF COL_LENGTH('jeelakar_jb.tbl_profiles', 'ResetTokenHash') IS NULL
BEGIN
    ALTER TABLE [jeelakar_jb].[tbl_profiles]
    ADD [ResetTokenHash] NVARCHAR(128) NULL;
END
GO

IF COL_LENGTH('jeelakar_jb.tbl_profiles', 'ResetTokenExpiresAt') IS NULL
BEGIN
    ALTER TABLE [jeelakar_jb].[tbl_profiles]
    ADD [ResetTokenExpiresAt] DATETIME2 NULL;
END
GO
