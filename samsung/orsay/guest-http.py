#!/usr/bin/env python
# HTTP Range para el EMP (Python 2.7 del OVA). Puerto 8080.
import os
import re
import socket
from BaseHTTPServer import BaseHTTPRequestHandler, HTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 8080


class Handler(BaseHTTPRequestHandler):
	def log_message(self, fmt, *args):
		print('%s - %s' % (self.client_address[0], fmt % args))

	def _path(self):
		rel = os.path.normpath(self.path.split('?')[0].lstrip('/'))
		full = os.path.join(ROOT, rel)
		if not full.startswith(ROOT) or not os.path.isfile(full):
			return None
		return full

	def do_HEAD(self):
		self._send(False)

	def do_GET(self):
		self._send(True)

	def _send(self, body):
		path = self._path()
		if not path:
			self.send_error(404)
			return
		size = os.path.getsize(path)
		rng = self.headers.get('Range')
		start = 0
		end = size - 1
		code = 200
		if rng:
			m = re.match(r'bytes=(\d*)-(\d*)', rng)
			if m:
				if m.group(1):
					start = int(m.group(1))
				if m.group(2):
					end = int(m.group(2))
				if end >= size:
					end = size - 1
				code = 206
		length = end - start + 1
		self.send_response(code)
		self.send_header('Content-Type', 'video/mp4')
		self.send_header('Accept-Ranges', 'bytes')
		self.send_header('Content-Length', str(length))
		if code == 206:
			self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
		self.send_header('Access-Control-Allow-Origin', '*')
		self.end_headers()
		if not body or self.command == 'HEAD':
			return
		fp = open(path, 'rb')
		try:
			fp.seek(start)
			left = length
			while left > 0:
				chunk = fp.read(min(65536, left))
				if not chunk:
					break
				self.wfile.write(chunk)
				left -= len(chunk)
		finally:
			fp.close()


class Server(HTTPServer):
	address_family = socket.AF_INET
	allow_reuse_address = True


def main():
	httpd = Server(('0.0.0.0', PORT), Handler)
	print('guest-http 0.0.0.0:%d root=%s' % (PORT, ROOT))
	httpd.serve_forever()


if __name__ == '__main__':
	main()
