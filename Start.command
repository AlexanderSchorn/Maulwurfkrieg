#!/bin/zsh
cd "$(dirname "$0")"
if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 wird benötigt. Bitte Python 3 installieren und erneut starten."
  read -r "reply?Enter zum Schließen."
  exit 1
fi
python3 -u server.py
