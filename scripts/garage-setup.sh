#!/bin/sh
set -e
export MSYS_NO_PATHCONV=1

if [ -f .env ]; then
  set -a
  . ./.env
  set +a
fi

PRIVATE_BUCKET="private-docs"
PUBLIC_BUCKET="${GARAGE_BUCKET:-public-images}"
KEY="${GARAGE_ACCESS_KEY}"

if [ -z "$KEY" ]; then
  echo "ERROR: GARAGE_ACCESS_KEY not set, check your .env file"
  exit 1
fi

exec_garage() {
  docker compose exec -T garage /garage "$@"
}

echo "waiting for garage..."
until exec_garage status >/dev/null 2>&1; do sleep 1; done

if exec_garage bucket info "$PUBLIC_BUCKET" 2>/dev/null | grep -q "Website access: true"; then
  echo "$PUBLIC_BUCKET already website-enabled, skipping"
else
  exec_garage bucket website --allow "$PUBLIC_BUCKET"
fi

if exec_garage bucket list | grep -q "$PRIVATE_BUCKET"; then
  echo "$PRIVATE_BUCKET already exists, skipping"
else
  exec_garage bucket create "$PRIVATE_BUCKET"
  exec_garage bucket allow --read --write --owner "$PRIVATE_BUCKET" --key "$KEY"
fi

echo "garage setup complete"
exec_garage bucket list
