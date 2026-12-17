IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_id' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_id]
    ON [jeelakar_jb].[tbl_profiles] ([id]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_cell1' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_cell1]
    ON [jeelakar_jb].[tbl_profiles] ([cell1]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_email1' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_email1]
    ON [jeelakar_jb].[tbl_profiles] ([email1]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_search' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_search]
    ON [jeelakar_jb].[tbl_profiles] ([activation], [verification], [hide], [gender], [idNo] DESC)
    INCLUDE ([id], [sn], [name], [caste], [subCaste], [gothram], [dob], [height], [ms], [star], [padam], [qualification], [qid], [occupation], [oid], [income], [ctv], [native], [rid], [photo], [photoPassword], [contacted], [suspend], [party], [fp]);
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_tbl_profiles_search_all' AND object_id = OBJECT_ID('jeelakar_jb.tbl_profiles'))
BEGIN
    CREATE NONCLUSTERED INDEX [IX_tbl_profiles_search_all]
    ON [jeelakar_jb].[tbl_profiles] ([activation], [verification], [hide], [contacted], [suspend], [idNo] DESC)
    INCLUDE ([id], [sn], [name], [gender], [caste], [subCaste], [gothram], [dob], [height], [ms], [star], [padam], [qualification], [qid], [occupation], [oid], [income], [ctv], [native], [rid], [photo], [photoPassword], [party], [fp]);
END
GO
