"""Backend server Python cho Lặng Studio (phục vụ web tĩnh + API đồng bộ seed.json)."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "seed.json")


def load_state():
    if not os.path.exists(DATA_FILE):
        return {"site": {}, "products": [], "vouchers": [], "orders": [], "messages": []}
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_state(state):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)


class LangStudioHandler(SimpleHTTPRequestHandler):
    def _send_json(self, data, status=200):
        body = json.dumps(data, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path == "/api/state":
            return self._send_json(load_state())
        if parsed.path == "/api/products":
            return self._send_json(load_state().get("products", []))
        if parsed.path == "/api/vouchers":
            return self._send_json(load_state().get("vouchers", []))
        if parsed.path == "/api/orders":
            return self._send_json(load_state().get("orders", []))
        return super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        length = int(self.headers.get("Content-Length", 0))
        payload = json.loads(self.rfile.read(length).decode("utf-8") or "{}")
        state = load_state()

        if parsed.path == "/api/state":
            for key in ("site", "products", "vouchers", "orders", "messages"):
                if key in payload:
                    state[key] = payload[key]
            save_state(state)
            return self._send_json({"ok": True})

        if parsed.path == "/api/orders":
            orders = state.setdefault("orders", [])
            orders.insert(0, payload)
            save_state(state)
            return self._send_json(payload, status=201)

        return self._send_json({"error": "Not found"}, status=404)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    os.chdir(BASE_DIR)
    server = ThreadingHTTPServer(("0.0.0.0", port), LangStudioHandler)
    print(f"Lặng Studio đang chạy tại http://localhost:{port}")
    server.serve_forever()
