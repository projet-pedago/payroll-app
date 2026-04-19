#!/bin/sh
set -e

echo "Waiting for database to be ready..."
while ! nc -z postgres 5432; do
  sleep 1
done
echo "Database is ready!"

echo "Running database migrations..."
npx prisma migrate deploy

echo "Seeding database..."
node prisma/seed.js

echo "Starting application..."
exec "$@"