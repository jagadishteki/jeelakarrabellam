-- ============================================================================
-- Run this script in SQL Server AFTER migrating from MySQL (idempotent).
-- Ensures tbl_emailverification.datetime, tbl_history.lcd, and
-- tbl_history.schedule allow NULL and converts any '1970-01-01' / '1900-01-01'
-- legacy placeholder dates to NULL.
-- ============================================================================

DECLARE @sql NVARCHAR(MAX);

-- Drop any legacy default constraint on tbl_emailverification.datetime
SELECT @sql = N'ALTER TABLE [jeelakar_jb].[tbl_emailverification] DROP CONSTRAINT ' + QUOTENAME(dc.name)
FROM sys.default_constraints dc
JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
WHERE dc.parent_object_id = OBJECT_ID('jeelakar_jb.tbl_emailverification')
  AND c.name = 'datetime';
IF @sql IS NOT NULL EXEC sp_executesql @sql;

SET @sql = NULL;
SELECT @sql = N'ALTER TABLE [jeelakar_jb].[tbl_history] DROP CONSTRAINT ' + QUOTENAME(dc.name)
FROM sys.default_constraints dc
JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
WHERE dc.parent_object_id = OBJECT_ID('jeelakar_jb.tbl_history')
  AND c.name = 'lcd';
IF @sql IS NOT NULL EXEC sp_executesql @sql;

SET @sql = NULL;
SELECT @sql = N'ALTER TABLE [jeelakar_jb].[tbl_history] DROP CONSTRAINT ' + QUOTENAME(dc.name)
FROM sys.default_constraints dc
JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
WHERE dc.parent_object_id = OBJECT_ID('jeelakar_jb.tbl_history')
  AND c.name = 'schedule';
IF @sql IS NOT NULL EXEC sp_executesql @sql;
GO

ALTER TABLE [jeelakar_jb].[tbl_emailverification] ALTER COLUMN [datetime] DATETIME2 NULL;
UPDATE [jeelakar_jb].[tbl_emailverification]
SET [datetime] = NULL
WHERE [datetime] <= '1970-01-01 00:00:01';
GO

ALTER TABLE [jeelakar_jb].[tbl_history] ALTER COLUMN [lcd] DATETIME2 NULL;
ALTER TABLE [jeelakar_jb].[tbl_history] ALTER COLUMN [schedule] DATE NULL;

UPDATE [jeelakar_jb].[tbl_history]
SET [lcd] = NULL
WHERE [lcd] <= '1970-01-01 00:00:01';

UPDATE [jeelakar_jb].[tbl_history]
SET [schedule] = NULL
WHERE [schedule] <= '1970-01-01';
GO
