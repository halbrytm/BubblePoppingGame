#!/bin/bash
# Dwuklik na tym pliku w Finderze uruchamia grę w przeglądarce.
cd "$(dirname "$0")" || exit 1
exec python3 server.py
