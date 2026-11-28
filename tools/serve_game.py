import argparse
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

parser = argparse.ArgumentParser()
parser.add_argument('--host', default='127.0.0.1')
parser.add_argument('--port', default=8000, type=int)
parser.add_argument('--strictPort', action='store_true')
args = parser.parse_args()
ThreadingHTTPServer((args.host, args.port), SimpleHTTPRequestHandler).serve_forever()
