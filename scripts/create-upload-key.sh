#!/bin/bash
set -euo pipefail
set +x
umask 077
dir="$HOME/.config/shadow-thief"
mkdir -p "$HOME/.config"
mkdir "$dir" || { echo "Existing directory or permission error. Inspect before proceeding."; exit 1; }
cd "$dir"
if [[ ${1:-} == --random ]]; then
  openssl rand -hex 32 > store.password
else
  read -rs -p "New upload password (16+ characters): " secret
  echo
  read -rs -p "Repeat password: " confirmation
  echo
  [[ "$secret" == "$confirmation" && ${#secret} -ge 16 ]] || { echo "Passwords differ or too short."; rmdir "$dir"; exit 1; }
  printf '%s\n' "$secret" > store.password
  unset secret confirmation
fi
keytool -genkeypair -keystore shadow-thief-upload.jks -storetype JKS -alias shadow-thief \
  -keyalg RSA -keysize 3072 -validity 10958 -storepass:file store.password -keypass:file store.password \
  -dname "CN=Abhijit Patil, OU=Game Development, O=ShadowForge Games, L=Pune, ST=Maharashtra, C=IN"
