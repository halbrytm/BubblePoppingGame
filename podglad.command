#!/bin/bash
# Dwuklik na tym pliku w Finderze otwiera podgląd wyglądu (postacie, bańki, klepsydra).
cd "$(dirname "$0")" || exit 1
exec python3 server.py preview.html
