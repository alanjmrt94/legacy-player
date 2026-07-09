#!/usr/bin/env node
/**
 * Genera favicon.ico y PNGs desde dist/icon_base.png (metadatos limpios).
 * Requiere ImageMagick (convert).
 */
'use strict';

var cp = require('child_process');
var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');
var source = path.join(root, 'dist', 'icon_base.png');
var iconsDir = path.join(root, 'dist', 'icons');
var faviconOut = path.join(root, 'favicon.ico');

/** Tamaños PNG de referencia (dist/icons/). */
var PNG_SIZES = [16, 32, 48, 64, 128];

/** Tamaños embebidos en favicon.ico (legacy IE8 / Win98). */
var ICO_SIZES = [16, 32, 48];

function hasConvert() {
	try {
		cp.execFileSync('convert', ['-version'], { stdio: 'ignore' });
		return true;
	} catch (e) {
		return false;
	}
}

function runConvert(args) {
	cp.execFileSync('convert', args, { stdio: 'inherit' });
}

function ensureSource() {
	if (!fs.existsSync(source)) {
		console.error('No se encontro la fuente: dist/icon_base.png');
		process.exit(1);
	}
}

function generatePngSet() {
	var size;
	var out;

	if (!fs.existsSync(iconsDir)) {
		fs.mkdirSync(iconsDir, { recursive: true });
	}

	for (var i = 0; i < PNG_SIZES.length; i++) {
		size = PNG_SIZES[i];
		out = path.join(iconsDir, 'icon-' + size + '.png');
		runConvert([
			source,
			'-strip',
			'-background', 'none',
			'-resize', size + 'x' + size,
			out
		]);
		console.log('PNG:', path.relative(root, out));
	}
}

function generateFavicon() {
	var resizeList = ICO_SIZES.join(',');

	runConvert([
		source,
		'-strip',
		'-background', 'none',
		'-define', 'icon:auto-resize=' + resizeList,
		faviconOut
	]);
	console.log('ICO:', path.relative(root, faviconOut), '(' + resizeList + ')');
}

function verifyFavicon() {
	var info;

	try {
		info = cp.execFileSync('identify', [faviconOut], { encoding: 'utf8' });
		console.log('\nContenido favicon.ico:');
		console.log(info.trim().split('\n').map(function(line) {
			return '  ' + line;
		}).join('\n'));
	} catch (e) {
		/* identify opcional */
	}
}

function main() {
	if (!hasConvert()) {
		console.error('ImageMagick no encontrado. Instale: convert (paquete imagemagick).');
		process.exit(1);
	}

	ensureSource();
	console.log('Fuente:', path.relative(root, source));
	generatePngSet();
	generateFavicon();
	verifyFavicon();
	console.log('\nListo. Actualice dist/icon_base.png y ejecute: npm run icons');
}

main();
