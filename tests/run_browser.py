"""Run the browser suite in an isolated headless Chromium profile."""

import argparse
import base64
import hashlib
import json
import re
import signal
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from threading import Event, Thread
from urllib.parse import urlsplit


ROOT = Path(__file__).resolve().parents[1]


class TestServer(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_POST(self):
        if self.path != '/tests/result' or self.headers.get('Origin') != f'http://127.0.0.1:{self.server.server_port}':
            return self.send_error(404)
        size = int(self.headers.get('Content-Length', 0))
        if not 0 < size <= 100000:
            return self.send_error(400)
        self.server.report = self.rfile.read(size).decode()
        self.send_response(204)
        self.end_headers()
        self.server.finished.set()

    def do_GET(self):
        if urlsplit(self.path).path == '/fixture-challenge.html':
            # Test-only catalog. The shipped app contains no challenge objectives.
            objectives = [dict(id='test-session', title='Fixture session', type='sessions', target=1)]
            objectives.extend(dict(id=f'test-{i}', title=f'Fixture {i}', type='manual', target=1) for i in range(6))
            html = (ROOT / 'move-mix-v1.25.html').read_text(encoding='utf-8')
            html = html.replace('const winterChallenge={from:null,through:null,objectives:[]};',
                                'const winterChallenge=' + json.dumps(dict(from_=None, through='9999-12-31', objectives=objectives)).replace('\"from_\"', '\"from\"') + ';')
            script = html.split('<script>', 1)[1].split('</script>', 1)[0]
            digest = base64.b64encode(hashlib.sha256(script.encode()).digest()).decode()
            body = re.sub(r'sha256-[\w+/=]+', 'sha256-' + digest, html, count=1).encode()
            self.send_response(200)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return
        if urlsplit(self.path).path != '/version.json':
            return super().do_GET()
        self.server.update_requests.append((self.path, self.headers.get('Cookie'), self.headers.get('Referer')))
        body = b'{"version":"2.99.0"}'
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
    mac_chrome = Path('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
    if mac_chrome.is_file():
        return str(mac_chrome)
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
        server.finished = Event()
        Thread(target=server.serve_forever, daemon=True).start()
        with tempfile.TemporaryDirectory(prefix='move-mix-test-') as profile:
            process_options = (
                {'creationflags': subprocess.CREATE_NEW_PROCESS_GROUP}
                if os.name == 'nt' else {'start_new_session': True}
            )
            with subprocess.Popen([
                browser, '--headless', '--disable-gpu', '--disable-background-networking',
                '--disable-component-update', '--no-first-run', '--no-default-browser-check',
                f'--user-data-dir={profile}', f'http://127.0.0.1:{server.server_port}/tests/browser.html?runner=1',
            ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, **process_options) as process:
                try:
                    if not server.finished.wait(120):
                        raise SystemExit('Browser suite did not report completion within two minutes.')
                finally:
                    # Chrome launches helper processes that can keep writing to its profile.
                    # Stop the whole process group before TemporaryDirectory removes it.
                    if os.name == 'nt':
                        subprocess.run(
                            ['taskkill', '/T', '/F', '/PID', str(process.pid)],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=False,
                        )
                    else:
                        try:
                            os.killpg(process.pid, signal.SIGTERM)
                        except ProcessLookupError:
                            pass
                    process.wait(timeout=10)
        server.shutdown()
    report = server.report
    print(report)
    if not server.update_requests or any(request != ('/version.json',None,None) for request in server.update_requests):
        raise SystemExit(f'Unexpected update request data: {server.update_requests}')
    print(f'PASS  {len(server.update_requests)} manifest requests had no query data, cookies, or referrers')
    if 'FAIL  ' in report or not report.endswith('Complete.'):
        raise SystemExit(1)


if __name__ == '__main__':
    main()
