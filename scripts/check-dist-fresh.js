#!/usr/bin/env node
/**
 * Política dist/ (estilo TrVwBot assets):
 * - dist/ se versiona (TV/WebView sin Node).
 * - Tras `npm run build`, el checkout de dist/ debe quedar limpio.
 *
 * Uso: node scripts/check-dist-fresh.js
 * (asume que ya corrió el build en este job)
 */
'use strict';

var cp = require('child_process');
var path = require('path');

var root = path.join(__dirname, '..');
var paths = [
	'dist/legacy-player.js',
	'dist/legacy-player.min.js',
	'dist/legacy-player.minimal.js',
	'dist/legacy-player.minimal.min.js',
	'dist/techs'
];

var result = cp.spawnSync(
	'git',
	['diff', '--exit-code', '--'].concat(paths),
	{ cwd: root, encoding: 'utf8' }
);

if (result.status === 0) {
	console.log('check-dist-fresh: OK (dist/ coincide con el build)');
	process.exit(0);
}

console.error('check-dist-fresh: FAIL — dist/ versionado no coincide con el rebuild.');
console.error('Ejecutá `npm run build` y commiteá los artefactos, o revertí cambios en src/.');
if (result.stdout) {
	console.error(result.stdout);
}
if (result.stderr) {
	console.error(result.stderr);
}
process.exit(result.status || 1);
