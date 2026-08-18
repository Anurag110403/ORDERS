#!/bin/bash
set -e

APP_DIR="/var/app/staging/backend"

if [ -d "$APP_DIR/node_modules" ]; then
  echo "Removing stale node_modules to avoid permission conflicts..."
  rm -rf "$APP_DIR/node_modules"
fi

if [ -f "$APP_DIR/.package-lock.json" ]; then
  rm -f "$APP_DIR/.package-lock.json"
fi

echo "Permission fix hook completed."