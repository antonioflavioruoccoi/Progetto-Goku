"""Server di prova per Punti di vista: serve il sito e inoltra i messaggi tra host e telefoni.

Uso: python3 punti-di-vista/server.py  poi apri l'indirizzo stampato (stessa Wi-Fi per i telefoni).
shortcut: solo per provare in locale, senza stanze ne' password; la versione ufficiale va nel Worker.
"""
import json, queue, socket, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PORT = 8002
listeners, lock = [], threading.Lock()


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_GET(self):
        if self.path == "/punti-di-vista/info":
            body = json.dumps({"url": f"http://{lan_ip()}:{PORT}/punti-di-vista/"}).encode()
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            return self.wfile.write(body)
        if self.path != "/punti-di-vista/events":
            return super().do_GET()
        q = queue.Queue()
        with lock:
            listeners.append(q)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        try:
            while True:
                try:
                    msg = q.get(timeout=15)
                except queue.Empty:
                    msg = ": ping"  # tiene viva la connessione sui telefoni
                self.wfile.write(f"{msg}\n\n".encode())
                self.wfile.flush()
        except OSError:
            pass
        finally:
            with lock:
                listeners.remove(q)

    def do_POST(self):
        if self.path != "/punti-di-vista/send":
            return self.send_error(404)
        size = int(self.headers.get("Content-Length", 0))
        if not 0 < size < 20000:
            return self.send_error(413)
        try:
            data = json.dumps(json.loads(self.rfile.read(size)))
        except ValueError:
            return self.send_error(400)
        with lock:
            for q in listeners:
                q.put(f"data: {data}")
        self.send_response(204)
        self.end_headers()


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parent.parent
    server = ThreadingHTTPServer(("0.0.0.0", PORT), partial(Handler, directory=str(root)))
    server.daemon_threads = True
    print(f"Host (computer): http://localhost:{PORT}/punti-di-vista/?host")
    print(f"Telefoni:        http://{lan_ip()}:{PORT}/punti-di-vista/", flush=True)
    server.serve_forever()
