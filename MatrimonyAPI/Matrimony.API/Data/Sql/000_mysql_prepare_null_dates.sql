-- ============================================================================
-- Run this script in MySQL BEFORE converting/importing into SQL Server.
-- Converts legacy MySQL zero dates ('0000-00-00', '0000-00-00 00:00:00') and
-- any prior '1970-01-01' placeholders to NULL across all migrated tables.
-- ============================================================================

SET @OLD_SQL_MODE = @@SQL_MODE;
SET SQL_MODE = '';
SET SQL_SAFE_UPDATES = 0;

-- 1. tbl_emailVerification
ALTER TABLE `tbl_emailVerification`
    MODIFY COLUMN `datetime` DATETIME NULL DEFAULT NULL;

UPDATE `tbl_emailVerification`
SET `datetime` = NULL
WHERE `datetime` = '0000-00-00 00:00:00'
   OR `datetime` = '1970-01-01 00:00:01';

-- 2. tbl_history
ALTER TABLE `tbl_history`
    MODIFY COLUMN `lcd` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `schedule` DATE NULL DEFAULT NULL;

UPDATE `tbl_history`
SET `lcd` = NULL
WHERE `lcd` = '0000-00-00 00:00:00'
   OR `lcd` = '1970-01-01 00:00:01';

UPDATE `tbl_history`
SET `schedule` = NULL
WHERE `schedule` = '0000-00-00'
   OR `schedule` = '1970-01-01';

-- 3. tbl_profiles
ALTER TABLE `tbl_profiles`
    MODIFY COLUMN `dob` DATE NULL DEFAULT NULL,
    MODIFY COLUMN `cntDate` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `cd` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `login` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `md` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `timestamp` DATETIME NULL DEFAULT NULL;

UPDATE `tbl_profiles` SET `dob`       = NULL WHERE `dob`       = '0000-00-00';
UPDATE `tbl_profiles` SET `cntDate`   = NULL WHERE `cntDate`   = '0000-00-00 00:00:00';
UPDATE `tbl_profiles` SET `cd`        = NULL WHERE `cd`        = '0000-00-00 00:00:00';
UPDATE `tbl_profiles` SET `login`     = NULL WHERE `login`     = '0000-00-00 00:00:00';
UPDATE `tbl_profiles` SET `md`        = NULL WHERE `md`        = '0000-00-00 00:00:00';
UPDATE `tbl_profiles` SET `timestamp` = NULL WHERE `timestamp` = '0000-00-00 00:00:00';

-- 4. tbl_requests
ALTER TABLE `tbl_requests`
    MODIFY COLUMN `cd` DATETIME NULL DEFAULT NULL,
    MODIFY COLUMN `ud` DATETIME NULL DEFAULT NULL;

UPDATE `tbl_requests` SET `cd` = NULL WHERE `cd` = '0000-00-00 00:00:00';
UPDATE `tbl_requests` SET `ud` = NULL WHERE `ud` = '0000-00-00 00:00:00';

-- 5. tbl_subscription
ALTER TABLE `tbl_subscription`
    MODIFY COLUMN `ad` DATE NULL DEFAULT NULL,
    MODIFY COLUMN `ed` DATE NULL DEFAULT NULL;

UPDATE `tbl_subscription` SET `ad` = NULL WHERE `ad` = '0000-00-00';
UPDATE `tbl_subscription` SET `ed` = NULL WHERE `ed` = '0000-00-00';

-- 6. tbl_successstories
ALTER TABLE `tbl_successstories`
    MODIFY COLUMN `marriageDate` DATE NULL DEFAULT NULL;

UPDATE `tbl_successstories`
SET `marriageDate` = NULL
WHERE `marriageDate` = '0000-00-00';

SET SQL_SAFE_UPDATES = 1;
SET SQL_MODE = @OLD_SQL_MODE;
