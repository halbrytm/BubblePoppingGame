#!/usr/bin/env python3
"""Lokalny serwer gry. Uruchom: python3 server.py (albo dwuklik na start.command).
Opcjonalnie strona do otwarcia: python3 server.py preview.html (podglad.command).

Serwer działa tylko na tym komputerze (adres 127.0.0.1) – nikt inny w sieci
nie ma do niego dostępu. Obraz z kamery i tak nigdy nie trafia do serwera:
przetwarza go przeglądarka, na tym komputerze.
"""
import errno
import functools
import http.server
import os
import subprocess
import sys
import webbrowser

HOST = "127.0.0.1"
PORT = 8000
URL = f"http://{HOST}:{PORT}/"
ROOT = os.path.dirname(os.path.abspath(__file__))
CHROME = "/Applications/Google Chrome.app"


class Handler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".mjs": "text/javascript",
        ".wasm": "application/wasm",
        ".task": "application/octet-stream",
    }

    def end_headers(self):
        # Bez pamięci podręcznej: po zmianie pliku wystarczy odświeżyć stronę.
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_request(self, code="-", size="-"):
        # Pokazuj tylko błędy (np. brak pliku), nie każde zapytanie.
        if str(code)[0] in "45":
            super().log_request(code, size)


def open_browser():
    url = URL + (sys.argv[1] if len(sys.argv) > 1 else "")
    if os.path.exists(CHROME):
        subprocess.run(["open", "-a", "Google Chrome", url])
    else:
        webbrowser.open(url)


def main():
    handler = functools.partial(Handler, directory=ROOT)
    try:
        server = http.server.ThreadingHTTPServer((HOST, PORT), handler)
    except OSError as e:
        if e.errno == errno.EADDRINUSE:
            print("Gra już działa – otwieram ją w przeglądarce.")
            open_browser()
            return
        raise

    print(f"Gra działa pod adresem {URL}")
    print("Żeby ją wyłączyć: zamknij to okno albo naciśnij Ctrl+C.")
    open_browser()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nSerwer zatrzymany.")
    finally:
        server.server_close()


if __name__ == "__main__":
    sys.exit(main())
