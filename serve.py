"""Serve the bundled offline web app on localhost and open the browser."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Timer
import webbrowser


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=Path(__file__).resolve().parent / "dist")
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Open {url}  (Ctrl+C to stop)", flush=True)
        browser = Timer(0.25, webbrowser.open, args=(url,))
        browser.daemon = True
        browser.start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
