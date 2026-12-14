"""Run the browser suite in an isolated headless Chromium profile."""

import argparse
from functools import partial
from html import unescape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from threading import Thread
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]


class TestServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        if urlsplit(self.path).path != '/version.json':
            return super().do_GET()
        self.server.update_requests.append((self.path, self.headers.get('Cookie'), self.headers.get('Referer')))
        body = b'{"version":"1.99.0"}'
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        try:
            self.wfile.write(body)
        except (ConnectionAbortedError, ConnectionResetError, BrokenPipeError):
            pass  # Navigating the test frame can cancel an outstanding check.


def find_browser():
    names = ['chromium', 'chromium-browser', 'google-chrome', 'msedge']
    for name in names:
        found = shutil.which(name)
        if found:
            return found
    for directory in [os.environ.get('ProgramFiles(x86)'), os.environ.get('ProgramFiles')]:
        if directory:
            for suffix in ['Microsoft/Edge/Application/msedge.exe', 'Google/Chrome/Application/chrome.exe']:
                candidate = Path(directory, suffix)
                if candidate.is_file():
                    return str(candidate)
    raise SystemExit('Provide a Chromium or Edge executable with --browser.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--browser')
    args = parser.parse_args()
    browser = args.browser or find_browser()
    with ThreadingHTTPServer(('127.0.0.1', 0), partial(TestServer, directory=ROOT)) as server:
        server.update_requests = []
        Thread(target=server.serve_forever, daemon=True).start()
        with tempfile.TemporaryDirectory(prefix='move-mix-test-') as profile:
            completed = subprocess.run([
                browser, '--headless', '--disable-gpu', '--disable-background-networking',
                '--disable-component-update', '--no-first-run', '--no-default-browser-check',
                '--virtual-time-budget=35000', f'--user-data-dir={profile}', '--dump-dom',
                f'http://127.0.0.1:{server.server_port}/tests/browser.html',
            ], capture_output=True, encoding='utf-8', errors='replace', timeout=55)
        server.shutdown()
    match = re.search(r'<pre\b[^>]*id="results"[^>]*data-complete="true"[^>]*>(.*?)</pre>', completed.stdout, re.S)
    if not match:
        print(completed.stderr[-2500:])
        print(completed.stdout[-2500:])
        raise SystemExit('Browser suite did not finish.')
    report = unescape(match.group(1))
    print(report)
    if not server.update_requests or any(request != ('/version.json',None,None) for request in server.update_requests):
        raise SystemExit(f'Unexpected update request data: {server.update_requests}')
    print(f'PASS  {len(server.update_requests)} manifest requests had no query data, cookies, or referrers')
    if 'FAIL  ' in report or completed.returncode:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
