"""Serve the calendar to a single Android device through USB, without a LAN listener."""
import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import subprocess
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
FILES = {"index.html": "text/html", "style.css": "text/css",
         "app-icon.svg": "image/svg+xml",
         "calendar.js": "text/javascript", "icons.js": "text/javascript", "app.js": "text/javascript"}


class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if path == "/favicon.ico":
            self.send_response(204)
            self.end_headers()
            return
        check = path.startswith("/check/")
        name = path.removeprefix("/check/" if check else "/") or "index.html"
        if name not in FILES:
            self.send_error(404)
            return
        text = (ROOT / name).read_text(encoding="utf-8")
        if check and name == "index.html":
            check_js = (ROOT / "usb_check.js").read_text(encoding="utf-8")
            text = text.replace("</body>", f"<script>{check_js}</script></body>")
        if check and name == "app.js":
            # Give test fixtures their own storage keys, including the old data import.
            text = text.replace("caliendarbook.demo.", "caliendarbook.usb-test.")
        payload = text.encode("utf-8")
        self.send_response(200)
        self.send_header("Content-Type", FILES[name] + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)

    def do_POST(self):
        if self.path != "/result" or self.headers.get("Origin") != self.server.origin:
            self.send_error(403)
            return
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 2048:
                raise ValueError
            report = json.loads(self.rfile.read(size))
            if not isinstance(report, dict):
                raise ValueError
        except ValueError:
            self.send_error(400)
            return
        print("真机检查", json.dumps(report, ensure_ascii=False), flush=True)
        self.send_response(204)
        self.end_headers()


def main():
    parser = argparse.ArgumentParser(description="通过 USB 在安卓手机浏览器预览月历")
    parser.add_argument("--serial", help="adb 设备序列号，默认选择唯一通过 USB 连接的手机")
    parser.add_argument("--port", type=int, default=8787)
    parser.add_argument("--check", action="store_true", help="先在隔离数据中检查布局和基本交互")
    args = parser.parse_args()
    adb = ["adb", "-s", args.serial] if args.serial else ["adb", "-d"]
    with ThreadingHTTPServer(("127.0.0.1", args.port), Preview) as server:
        server.origin = f"http://127.0.0.1:{server.server_port}"
        endpoint = f"tcp:{server.server_port}"
        subprocess.run([*adb, "reverse", "--no-rebind", endpoint, endpoint], check=True)
        try:
            url = server.origin + ("/check/" if args.check else "/")
            subprocess.run([*adb, "shell", "am", "start", "-a", "android.intent.action.VIEW",
                            "-d", url], check=True)
            print(f"手机预览 {server.origin}/  修改后在手机刷新，按 Ctrl+C 停止。", flush=True)
            server.serve_forever()
        except KeyboardInterrupt:
            pass
        finally:
            subprocess.run([*adb, "reverse", "--remove", endpoint], check=False)


if __name__ == "__main__":
    main()
