#!/usr/bin/env node
/**
 * Sirve Apps/LegacyPlayer con HTTP Range (el plugin Orsay lo pide).
 * Puerto 3080. Desde el guest: http://10.0.2.2:3080/media/video.mp4
 */
'use strict';

var http = require('http');
var fs = require('fs');
var path = require('path');
var url = require('url');

var root = path.join(__dirname, '..');
var dir = path.join(root, 'emulator', 'sdk-4.1', 'Samsung_TV_SDK_4_Linux', 'Apps', 'LegacyPlayer');
var port = parseInt(process.env.ORSAY_MEDIA_PORT || '3080', 10);
var logPath = process.env.ORSAY_MEDIA_LOG || '/tmp/legacy-player-media-http.log';

if (!fs.existsSync(dir)) {
	console.error('No está la app Orsay en:');
	console.error('  ' + dir);
	console.error('Ejecutá: npm run widget && bash scripts/sync-samsung-emulator-app.sh');
	process.exit(1);
}

function stamp() {
	return new Date().toISOString();
}

function clientAddr(req) {
	return (req.socket && req.socket.remoteAddress) || '?';
}

function logLine(text) {
	var line = stamp() + ' ' + text;
	try {
		fs.appendFileSync(logPath, line + '\n');
	} catch (ignore) {}
	if (process.stdout.isTTY) {
		console.log(line);
	}
}

function contentType(filePath) {
	if (/\.mp4$/i.test(filePath)) {
		return 'video/mp4';
	}
	if (/\.js$/i.test(filePath)) {
		return 'application/javascript';
	}
	if (/\.css$/i.test(filePath)) {
		return 'text/css';
	}
	if (/\.html$/i.test(filePath)) {
		return 'text/html';
	}
	return 'application/octet-stream';
}

function safeJoin(base, reqPath) {
	var decoded = decodeURIComponent((reqPath || '/').split('?')[0]);
	var rel = path.normalize(decoded).replace(/^(\.\.[/\\])+/, '');
	return path.join(base, rel);
}

http.createServer(function(req, res) {
	var parsed = url.parse(req.url);
	var filePath = safeJoin(dir, parsed.pathname);
	var stat;
	var range;
	var match;
	var start;
	var end;
	var chunkSize;
	var stream;
	var ua = req.headers['user-agent'] || '-';
	var peer = clientAddr(req);

	res.setHeader('Access-Control-Allow-Origin', '*');
	res.setHeader('Accept-Ranges', 'bytes');
	res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type');
	res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

	if (parsed.pathname === '/health') {
		logLine(peer + ' ' + req.method + ' /health ua=' + ua);
		res.writeHead(200, { 'Content-Type': 'text/plain' });
		res.end('ok\n');
		return;
	}

	if (req.method === 'OPTIONS') {
		logLine(peer + ' OPTIONS ' + parsed.pathname + ' ua=' + ua);
		res.writeHead(204);
		res.end();
		return;
	}

	if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
		logLine(peer + ' ' + req.method + ' ' + parsed.pathname + ' -> 404 ua=' + ua);
		res.writeHead(404);
		res.end('not found');
		return;
	}

	stat = fs.statSync(filePath);
	range = req.headers.range;

	if (range) {
		match = String(range).match(/bytes=(\d*)-(\d*)/);
		start = match && match[1] ? parseInt(match[1], 10) : 0;
		end = match && match[2] ? parseInt(match[2], 10) : stat.size - 1;
		if (end >= stat.size) {
			end = stat.size - 1;
		}
		chunkSize = end - start + 1;
		logLine(peer + ' ' + req.method + ' ' + parsed.pathname + ' -> 206 ' + range + ' ua=' + ua);
		res.writeHead(206, {
			'Content-Range': 'bytes ' + start + '-' + end + '/' + stat.size,
			'Accept-Ranges': 'bytes',
			'Content-Length': chunkSize,
			'Content-Type': contentType(filePath)
		});
		stream = fs.createReadStream(filePath, { start: start, end: end });
		stream.pipe(res);
		return;
	}

	logLine(peer + ' ' + req.method + ' ' + parsed.pathname + ' -> 200 size=' + stat.size + ' ua=' + ua);
	res.writeHead(200, {
		'Content-Length': stat.size,
		'Content-Type': contentType(filePath),
		'Accept-Ranges': 'bytes'
	});
	fs.createReadStream(filePath).pipe(res);
}).listen(port, '0.0.0.0', function() {
	logLine('listen 0.0.0.0:' + port + ' dir=' + dir + ' log=' + logPath);
	process.stdout.write('Guest NAT: http://10.0.2.2:' + port + '/media/video.mp4\n');
	process.stdout.write('Guest LAN: http://<IP-LAN>:' + port + '/media/video.mp4\n');
});
