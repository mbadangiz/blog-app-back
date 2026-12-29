#!/bin/sh
set -eu

export PATH="/usr/libexec/postgresql17:$PATH"

PGDATA="${PGDATA:-/var/lib/postgresql/data}"
PGRUN="/run/postgresql"
PG_USER="${POSTGRES_USER:-postgres}"
PG_PASS="${POSTGRES_PASSWORD:-postgres}"
PG_DB="${POSTGRES_DB:-blog_app}"

# Determine whether to use the embedded PostgreSQL server.
# - Default (no docker-compose, no external DB URL): starts embedded Postgres automatically.
# - If USE_EMBEDDED_DB=false OR DATA_BASE_CONNECTION_STRING points to an external host: skips it.
USE_EMBEDDED="${USE_EMBEDDED_DB:-auto}"
if [ "$USE_EMBEDDED" = "auto" ]; then
  if [ -z "${DATA_BASE_CONNECTION_STRING:-}" ]; then
    USE_EMBEDDED="true"
  else
    case "$DATA_BASE_CONNECTION_STRING" in
      *@localhost:*|*@127.0.0.1:*|*@localhost/*|*@127.0.0.1/*)
        USE_EMBEDDED="true"
        ;;
      *)
        USE_EMBEDDED="false"
        ;;
    esac
  fi
fi

# Ensure runtime directories exist with proper ownership
mkdir -p /app/uploads /app/storage
chown -R node:node /app/uploads /app/storage

if [ "$USE_EMBEDDED" = "true" ]; then
  echo "[entrypoint] Starting embedded PostgreSQL..."
  mkdir -p "$PGDATA" "$PGRUN"
  chown -R postgres:postgres "$PGDATA" "$PGRUN"
  chmod 700 "$PGDATA"

  if [ ! -f "$PGDATA/PG_VERSION" ]; then
    echo "[entrypoint] Initializing PostgreSQL data directory..."
    PASS_FILE="$(mktemp)"
    chmod 600 "$PASS_FILE"
    printf '%s' "$PG_PASS" > "$PASS_FILE"
    chown postgres:postgres "$PASS_FILE"
    su-exec postgres initdb \
      -D "$PGDATA" \
      -U "$PG_USER" \
      --pwfile="$PASS_FILE" \
      --auth=scram-sha-256 \
      --encoding=UTF8 \
      --no-locale
    rm -f "$PASS_FILE"
  fi

  su-exec postgres pg_ctl \
    -D "$PGDATA" \
    -l "$PGDATA/postgresql.log" \
    -o "-c listen_addresses=127.0.0.1 -c port=5432 -c unix_socket_directories=$PGRUN" \
    -w start

  # Ensure the application database exists
  DB_EXISTS="$(PGPASSWORD="$PG_PASS" su-exec postgres psql -h "$PGRUN" -U "$PG_USER" -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname='${PG_DB}'" || true)"
  if [ "$DB_EXISTS" != "1" ]; then
    echo "[entrypoint] Creating database '${PG_DB}'..."
    PGPASSWORD="$PG_PASS" su-exec postgres psql -h "$PGRUN" -U "$PG_USER" -d postgres -v ON_ERROR_STOP=1 -c "CREATE DATABASE \"${PG_DB}\";"
  fi

  # Ensure uuid-ossp extension is enabled (required by TypeORM uuid primary keys)
  PGPASSWORD="$PG_PASS" su-exec postgres psql -h "$PGRUN" -U "$PG_USER" -d "$PG_DB" -v ON_ERROR_STOP=1 -c 'CREATE EXTENSION IF NOT EXISTS "uuid-ossp";' >/dev/null

  export DATA_BASE_CONNECTION_STRING="${DATA_BASE_CONNECTION_STRING:-postgresql://${PG_USER}:${PG_PASS}@127.0.0.1:5432/${PG_DB}}"
  export DB_SSL="${DB_SSL:-false}"
  export DB_SYNCHRONIZE="${DB_SYNCHRONIZE:-true}"
  export AUTO_SEED="${AUTO_SEED:-true}"

  APP_PID=""
  shutdown() {
    echo "[entrypoint] Shutting down..."
    if [ -n "$APP_PID" ] && kill -0 "$APP_PID" 2>/dev/null; then
      kill -TERM "$APP_PID" 2>/dev/null || true
      wait "$APP_PID" 2>/dev/null || true
    fi
    su-exec postgres pg_ctl -D "$PGDATA" -m fast -w stop 2>/dev/null || true
    exit 0
  }
  trap shutdown INT TERM

  echo "[entrypoint] Starting NestJS API on port ${PORT:-8001}..."
  su-exec node node dist/main.js &
  APP_PID=$!

  set +e
  wait "$APP_PID"
  EXIT_CODE=$?
  set -e

  su-exec postgres pg_ctl -D "$PGDATA" -m fast -w stop 2>/dev/null || true
  exit "$EXIT_CODE"
fi

echo "[entrypoint] Using external PostgreSQL: skipping embedded database."
exec su-exec node node dist/main.js
