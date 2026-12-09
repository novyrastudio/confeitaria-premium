#!/usr/bin/env bash
# Mac/Linux: ./iniciar.sh  (ou: bash iniciar.sh)
cd "$(dirname "$0")" || exit 1
echo "== Confeitaria Premium: iniciando o site =="
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js não encontrado. Instale a versão LTS em https://nodejs.org e rode de novo."
  exit 1
fi
if [ ! -f .env.local ]; then
  cp .env.example .env.local
  echo "Criei o arquivo .env.local. Edite-o com a URL e a chave do Supabase (veja o README) e rode de novo."
  exit 0
fi
[ -d node_modules ] || npm install || exit 1
echo "O site vai abrir em http://localhost:5173"
npm run dev -- --open
