#!/usr/bin/env node
/**
 * Descarga polyfills de terceros a src/polyfills/vendor/.
 * Ejecutar tras clonar el repo: npm run vendor:polyfills
 */
'use strict';

var fs = require('fs');
var path = require('path');
var https = require('https');
var http = require('http');

var vendorDir = path.join(__dirname, '..', 'src', 'polyfills', 'vendor');

var FILES = [
	{
		url: 'https://cdnjs.cloudflare.com/ajax/libs/html5shiv/3.7.3/html5shiv-printshiv.min.js',
		name: 'html5shiv-printshiv.min.js'
	},
	{
		url: 'https://cdnjs.cloudflare.com/ajax/libs/es5-shim/4.5.15/es5-shim.min.js',
		name: 'es5-shim.min.js'
	},
	{
		url: 'https://cdnjs.cloudflare.com/ajax/libs/es5-shim/4.5.15/es5-sham.min.js',
		name: 'es5-sham.min.js'
	},
	{
		url: 'https://cdnjs.cloudflare.com/ajax/libs/json3/3.3.2/json3.min.js',
		name: 'json3.min.js'
	},
	{
		url: 'https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js',
		name: 'swfobject.min.js'
	},
	{
		url: 'https://raw.githubusercontent.com/ginpei/html5-youtube.js/master/html5-youtube.js',
		name: 'html5-youtube.js'
	},
	{
		url: 'https://raw.githubusercontent.com/ginpei/html5-youtube.js/master/html5-youtube.compat.js',
		name: 'html5-youtube.compat.js'
	}
];

function download(url) {
	return new Promise(function(resolve, reject) {
		var client = url.indexOf('https:') === 0 ? https : http;

		client.get(url, function(res) {
			if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
				download(res.headers.location).then(resolve, reject);
				return;
			}
			if (res.statusCode !== 200) {
				reject(new Error('HTTP ' + res.statusCode + ' para ' + url));
				return;
			}
			var chunks = [];
			res.on('data', function(chunk) { chunks.push(chunk); });
			res.on('end', function() { resolve(Buffer.concat(chunks)); });
		}).on('error', reject);
	});
}

async function main() {
	var i;
	var item;
	var out;

	fs.mkdirSync(vendorDir, { recursive: true });

	for (i = 0; i < FILES.length; i++) {
		item = FILES[i];
		out = path.join(vendorDir, item.name);
		process.stdout.write('Descargando ' + item.name + '... ');
		fs.writeFileSync(out, await download(item.url));
		console.log('OK');
	}

	console.log('\nPolyfills listos en src/polyfills/vendor/');
	console.log('console-noop.js se mantiene en el repo (archivo propio).');
}

main().catch(function(err) {
	console.error(err.message || err);
	process.exit(1);
});
