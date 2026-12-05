#!/bin/bash
mongo -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" --authenticationDatabase admin <<EOF
use $DB_DATABASE
db.createUser({
  user: "$DB_USERNAME",
  pwd: "$DB_PASSWORD",
  roles: [{ role: "readWrite", db: "$DB_DATABASE" }]
})
EOF
