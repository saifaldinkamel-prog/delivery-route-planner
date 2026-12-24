import json
import webbrowser
from functools import partial
from http.server import HTTPServer, SimpleHTTPRequestHandler
from pathlib import Path

from data import PLACES, WAREHOUSE, DISTANCES_KM
from planner import plan_route

PORT = 8000
WEB_FOLDER = Path(__file__).parent / "web"


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/api/places":
            self.send_json(200, {"places": PLACES, "warehouse": WAREHOUSE, "distances": DISTANCES_KM})
        else:
            super().do_GET()

    def do_POST(self):
        if self.path != "/api/route":
            self.send_json(404, {"error": "Not found."})
            return
        length = int(self.headers.get("Content-Length", 0))
        body = json.loads(self.rfile.read(length))
        try:
            result = plan_route(body.get("customers", []))
            self.send_json(200, result)
        except ValueError as error:
            self.send_json(400, {"error": str(error)})

    def send_json(self, status, data):
        payload = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    handler = partial(Handler, directory=str(WEB_FOLDER))
    server = HTTPServer(("127.0.0.1", PORT), handler)
    print(f"Delivery Route Planner running at http://127.0.0.1:{PORT}")
    webbrowser.open(f"http://127.0.0.1:{PORT}")
    server.serve_forever()
