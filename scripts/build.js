#!/usr/bin/env node
/**
 * Build Legacy Player: bundle completo, minimal y techs sueltos.
 */
'use strict';

var fs = require('fs');
var path = require('path');
var cp = require('child_process');

var root = path.join(__dirname, '..');
var src = path.join(root, 'src');
var dist = path.join(root, 'dist');
var techDist = path.join(dist, 'techs');

var CORE = [
	'debug.js',
	'utils.js',
	'platform.js',
	'config.js',
	'polyfills/loader.js'
];

var UI = [
	'ui/i18n.js',
	'ui/controls.js',
	'ui/settings.js',
	'ui/remote.js'
];

var TECH = {
	native: ['techs/native-tech.js'],
	orsay: ['techs/orsay-tech.js'],
	hls: ['techs/hls-tech.js'],
	youtube: ['techs/youtube-tech.js', 'techs/youtube-compat-tech.js'],
	vimeo: ['techs/vimeo-tech.js'],
	dailymotion: ['techs/dailymotion-tech.js'],
	flash: ['techs/flash-tech.js']
};

var OFFLINE = ['offline/register.js'];
var PLAYER = ['legacy-player.js'];

function read(rel) {
	return fs.readFileSync(path.join(src, rel), 'utf8');
}

function concat(files) {
	return files.map(read).join('\n');
}

function write(file, content) {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, content, 'utf8');
}

function minify(input, output) {
	/* uglify-js 3: --ie = quirks IE (reemplaza --ie8 de la 2.x) */
	cp.execSync(
		'uglifyjs --ie -c -m --comments "/@license|@preserve/" -o "' + output + '" -- "' + input + '"',
		{ stdio: 'inherit', cwd: root }
	);
}

function buildBundle(name, parts) {
	var outJs = path.join(dist, name + '.js');
	var outMin = path.join(dist, name + '.min.js');
	write(outJs, concat(parts));
	minify(outJs, outMin);
	return outJs;
}

cp.execSync('node scripts/check-ie8-syntax.js', { stdio: 'inherit', cwd: root });

fs.mkdirSync(techDist, { recursive: true });

var coreParts = CORE.slice();
var fullParts = CORE.concat(
	TECH.native,
	TECH.orsay,
	TECH.hls,
	TECH.youtube,
	TECH.vimeo,
	TECH.dailymotion,
	TECH.flash,
	OFFLINE,
	UI,
	PLAYER
);
var minimalParts = CORE.concat(TECH.native, PLAYER);

buildBundle('legacy-player', fullParts);
buildBundle('legacy-player.minimal', minimalParts);

Object.keys(TECH).forEach(function(key) {
	if (key === 'native') {
		return;
	}
	var out = path.join(techDist, key + '.js');
	write(out, concat(TECH[key]));
});

console.log('Build OK: dist/legacy-player.js, dist/legacy-player.minimal.js, dist/techs/*.js');
