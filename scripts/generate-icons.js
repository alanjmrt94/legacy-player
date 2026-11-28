#!/usr/bin/env node
/**
 * Genera favicon.ico y PNGs desde dist/icon_base.png (metadatos limpios).
 * Requiere ImageMagick (convert).
 *
 * Por defecto no sobrescribe archivos existentes (versionados en git).
 * Regenera solo los que falten, o todos con --force.
 */
'use strict';

var cp = require('child_process');
var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');
var source = path.join(root, 'dist', 'icon_base.png');
var iconsDir = path.join(root, 'dist', 'icons');
var faviconOut = path.join(root, 'site', 'favicon.ico');

/** Tamaños PNG de referencia (dist/icons/). */
var PNG_SIZES = [16, 32, 48, 64, 128];

/** Tamaños embebidos en favicon.ico (legacy IE8 / Win98). */
var ICO_SIZES = [16, 32, 48];

/**
 * Iconos de launcher Samsung.
 * Orsay: Thumb / BigThumb / List / BigList.
 * Tizen TV: icon.png 512×423.
 */
var WIDGET_ICONS = [
	{ rel: 'platforms/samsung/orsay/icons/thumb.png', geom: '106x87' },
	{ rel: 'platforms/samsung/orsay/icons/bigthumb.png', geom: '115x95' },
	{ rel: 'platforms/samsung/orsay/icons/list.png', geom: '85x70' },
	{ rel: 'platforms/samsung/orsay/icons/biglist.png', geom: '95x78' },
	{ rel: 'platforms/samsung/tizen/icon.png', geom: '512x423' }
];

var force = process.argv.indexOf('--force') !== -1;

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

function shouldWrite(outPath) {
	if (force) {
		return true;
	}
	if (fs.existsSync(outPath)) {
		console.log('Omitido (ya existe):', path.relative(root, outPath));
		return false;
	}
	return true;
}

function generatePngSet() {
	var size;
	var out;
	var wrote = 0;
	var skipped = 0;

	if (!fs.existsSync(iconsDir)) {
		fs.mkdirSync(iconsDir, { recursive: true });
	}

	for (var i = 0; i < PNG_SIZES.length; i++) {
		size = PNG_SIZES[i];
		out = path.join(iconsDir, 'icon-' + size + '.png');
		if (!shouldWrite(out)) {
			skipped++;
			continue;
		}
		runConvert([
			source,
			'-strip',
			'-background', 'none',
			'-resize', size + 'x' + size,
			out
		]);
		console.log('PNG:', path.relative(root, out));
		wrote++;
	}

	return { wrote: wrote, skipped: skipped };
}

function generateWidgetIcons() {
	var i;
	var item;
	var out;
	var wrote = 0;
	var skipped = 0;

	for (i = 0; i < WIDGET_ICONS.length; i++) {
		item = WIDGET_ICONS[i];
		out = path.join(root, item.rel);
		if (!shouldWrite(out)) {
			skipped++;
			continue;
		}
		fs.mkdirSync(path.dirname(out), { recursive: true });
		runConvert([
			source,
			'-strip',
			'-background', 'none',
			'-gravity', 'center',
			'-resize', item.geom,
			'-extent', item.geom,
			out
		]);
		console.log('Widget:', path.relative(root, out), '(' + item.geom + ')');
		wrote++;
	}

	return { wrote: wrote, skipped: skipped };
}

function generateFavicon() {
	var resizeList = ICO_SIZES.join(',');

	if (!shouldWrite(faviconOut)) {
		return { wrote: 0, skipped: 1 };
	}

	runConvert([
		source,
		'-strip',
		'-background', 'none',
		'-define', 'icon:auto-resize=' + resizeList,
		faviconOut
	]);
	console.log('ICO:', path.relative(root, faviconOut), '(' + resizeList + ')');
	return { wrote: 1, skipped: 0 };
}

function verifyFavicon() {
	var info;

	if (!fs.existsSync(faviconOut)) {
		return;
	}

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
	var pngResult;
	var icoResult;
	var widgetResult;
	var totalWrote;
	var totalSkipped;

	if (!hasConvert()) {
		console.error('ImageMagick no encontrado. Instale: convert (paquete imagemagick).');
		process.exit(1);
	}

	ensureSource();
	console.log('Fuente:', path.relative(root, source));
	if (force) {
		console.log('Modo: --force (sobrescribir existentes)');
	} else {
		console.log('Modo: incremental (omitir archivos existentes)');
	}

	pngResult = generatePngSet();
	icoResult = generateFavicon();
	widgetResult = generateWidgetIcons();
	totalWrote = pngResult.wrote + icoResult.wrote + widgetResult.wrote;
	totalSkipped = pngResult.skipped + icoResult.skipped + widgetResult.skipped;

	verifyFavicon();

	console.log('\nResumen: ' + totalWrote + ' generado(s), ' + totalSkipped + ' omitido(s).');
	if (totalWrote === 0 && totalSkipped > 0) {
		console.log('Para regenerar todo tras cambiar icon_base.png: npm run icons:force');
	} else if (totalWrote > 0) {
		console.log('Revise los cambios y commitee site/favicon.ico y dist/icons/ si corresponde.');
	}
}

main();
