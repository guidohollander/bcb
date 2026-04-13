#!/usr/bin/env sh
set -eu

until docker exec coagulation-buddy-mongodb mongosh -u admin -p devpassword --authenticationDatabase admin --quiet --eval "db.runCommand({ ping: 1 }).ok" >/dev/null 2>&1; do
  sleep 1
done

docker cp scripts/mongo-replica-init.js coagulation-buddy-mongodb:/tmp/mongo-replica-init.js
docker exec coagulation-buddy-mongodb mongosh -u admin -p devpassword --authenticationDatabase admin --quiet /tmp/mongo-replica-init.js || true
