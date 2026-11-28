#!/usr/bin/env node
/**
 * Arma dist/widgets/orsay y dist/widgets/tizen listos para USB o SDK.
 * Reescribe las rutas ../../ del esqueleto al layout del paquete
 * (dist/, src/css/, src/polyfills/vendor/).
 */
'use strict';

var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');

var TARGETS = [
	{ id: 'orsay', src: 'platforms/samsung/orsay' },
	{ id: 'tizen', src: 'platforms/samsung/tizen' }
];

function copyFile(from, to) {
	fs.mkdirSync(path.dirname(to), { recursive: true });
	fs.copyFileSync(from, to);
}

function copyTree(fromDir, toDir) {
	var names;
	var i;
	var from;
	var to;
	var stat;

	if (!fs.existsSync(fromDir)) {
		return;
	}

	names = fs.readdirSync(fromDir);
	for (i = 0; i < names.length; i++) {
		from = path.join(fromDir, names[i]);
		to = path.join(toDir, names[i]);
		stat = fs.statSync(from);
		if (stat.isDirectory()) {
			copyTree(from, to);
		} else {
			copyFile(from, to);
		}
	}
}

function rewriteHtml(html) {
	return html
		.split('../../../dist/').join('dist/')
		.split('../../../src/').join('src/')
		.split('../../dist/').join('dist/')
		.split('../../src/').join('src/');
}

function packageOne(target) {
	var srcDir = path.join(root, target.src);
	var outDir = path.join(root, 'dist', 'widgets', target.id);
	var indexPath = path.join(srcDir, 'index.html');
	var html;

	if (!fs.existsSync(indexPath)) {
		console.error('Falta', path.relative(root, indexPath));
		process.exit(1);
	}

	html = rewriteHtml(fs.readFileSync(indexPath, 'utf8'));
	fs.mkdirSync(outDir, { recursive: true });
	fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
	copyFile(path.join(srcDir, 'config.xml'), path.join(outDir, 'config.xml'));
	if (fs.existsSync(path.join(srcDir, 'http-bases.js'))) {
		copyFile(path.join(srcDir, 'http-bases.js'), path.join(outDir, 'http-bases.js'));
	} else if (fs.existsSync(path.join(srcDir, 'http-bases.example.js'))) {
		copyFile(path.join(srcDir, 'http-bases.example.js'), path.join(outDir, 'http-bases.js'));
	}
	if (fs.existsSync(path.join(srcDir, 'guest-net.sh'))) {
		copyFile(path.join(srcDir, 'guest-net.sh'), path.join(outDir, 'guest-net.sh'));
	}
	if (fs.existsSync(path.join(srcDir, 'guest-http.py'))) {
		copyFile(path.join(srcDir, 'guest-http.py'), path.join(outDir, 'guest-http.py'));
	}
	copyTree(path.join(srcDir, 'icons'), path.join(outDir, 'icons'));

	if (target.id === 'tizen') {
		var icon = path.join(srcDir, 'icon.png');
		if (fs.existsSync(icon)) {
			copyFile(icon, path.join(outDir, 'icon.png'));
		}
	}

	copyFile(
		path.join(root, 'dist', 'legacy-player.js'),
		path.join(outDir, 'dist', 'legacy-player.js')
	);
	copyFile(
		path.join(root, 'src', 'css', 'legacy-player.css'),
		path.join(outDir, 'src', 'css', 'legacy-player.css')
	);
	copyTree(
		path.join(root, 'src', 'polyfills', 'vendor'),
		path.join(outDir, 'src', 'polyfills', 'vendor')
	);

	fs.mkdirSync(path.join(outDir, 'media'), { recursive: true });
	console.log('Widget:', path.relative(root, outDir));
}

var bundle = path.join(root, 'dist', 'legacy-player.js');
var i;

if (!fs.existsSync(bundle)) {
	console.error('Falta dist/legacy-player.js. Ejecute npm run build antes.');
	process.exit(1);
}

for (i = 0; i < TARGETS.length; i++) {
	packageOne(TARGETS[i]);
}

console.log('Copie un MP4 en dist/widgets/<plataforma>/media/video.mp4 antes de instalar.');
