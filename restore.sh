#!/bin/bash
# PharmaCare AI Database Restore Script

if [ -z "$1" ]; then
  echo "Usage: ./restore.sh <path_to_sql_dump>"
  exit 1
fi

DUMP_FILE=$1
DB_USER="root"
DB_PASS="password123"
DB_NAME="pharmacare_ai"

if [ ! -f "${DUMP_FILE}" ]; then
  echo "Error: Backup file not found: ${DUMP_FILE}"
  exit 1
fi

echo "Restoring database '${DB_NAME}' from dump file: ${DUMP_FILE}..."
mysql -u${DB_USER} -p${DB_PASS} ${DB_NAME} < ${DUMP_FILE}

if [ $? -eq 0 ]; then
  echo "Database successfully restored!"
else
  echo "Error: Database restore failed!"
  exit 1
fi
