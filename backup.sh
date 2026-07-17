#!/bin/bash
# PharmaCare AI Database Backup Script

DB_USER="root"
DB_PASS="password123"
DB_NAME="pharmacare_ai"
BACKUP_DIR="./backups"
DATE=$(date +%Y-%m-%d_%H%M%S)
FILE_NAME="${BACKUP_DIR}/${DB_NAME}_backup_${DATE}.sql"

mkdir -p ${BACKUP_DIR}

echo "Starting MySQL database backup for '${DB_NAME}'..."
mysqldump -u${DB_USER} -p${DB_PASS} ${DB_NAME} > ${FILE_NAME}

if [ $? -eq 0 ]; then
  echo "Backup successfully completed: ${FILE_NAME}"
else
  echo "Error: Database backup failed!"
  exit 1
fi
