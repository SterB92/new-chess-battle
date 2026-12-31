"""Serveur local Python pour tester et héberger NewChessBattle."""
import http.server
import socketserver
import webbrowser
import os

PORT = 8000
REPERTOIRE = os.path.dirname(os.path.abspath(__file__))


class GestionnaireRequetes(http.server.SimpleHTTPRequestHandler):
    """Sert les fichiers statiques du jeu depuis le dossier du projet."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=REPERTOIRE, **kwargs)


def demarrer_serveur():
    """Lance le serveur HTTP et ouvre le jeu dans le navigateur."""
    with socketserver.TCPServer(("", PORT), GestionnaireRequetes) as httpd:
        url = f"http://localhost:{PORT}"
        print(f"NewChessBattle actif sur {url}")
        print("Appuyez sur Ctrl+C pour arrêter le serveur.")
        webbrowser.open(url)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nArrêt du serveur.")


if __name__ == "__main__":
    demarrer_serveur()
