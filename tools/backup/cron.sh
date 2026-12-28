#!/bin/bash
# Backup PITR hint — cron daily pg_dump (butuh service_role)
# 0 2 * * * /home/user/BengkelFlow/tools/backup/cron.sh
set -e
DATE=$(date +%Y%m%d)
echo "Backup hint — aktifkan di Supabase Dashboard → Database → Backups → PITR"
echo "Atau pg_dump: PGPASSWORD=\$SUPABASE_DB_PASS pg_dump -h db.lphyebexxtuutbdjyqii.supabase.co -U postgres -d postgres > backup-\$DATE.sql"
echo "Free 7 hari, Pro 30 hari"
