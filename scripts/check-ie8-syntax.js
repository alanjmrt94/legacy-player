#!/usr/bin/env node
/**
 * Comprueba patrones de sintaxis incompatibles con IE8 en src/ del bundle.
 */
'use strict';

var fs = require('fs');
var path = require('path');

var root = path.join(__dirname, '..');
var src = path.join(root, 'src');

var bundleFiles = [
	'debug.js', 'utils.js', 'platform.js', 'config.js', 'polyfills/loader.js',
	'techs/native-tech.js', 'techs/orsay-tech.js', 'techs/hls-tech.js', 'techs/youtube-tech.js',
	'techs/youtube-compat-tech.js', 'techs/vimeo-tech.js', 'techs/dailymotion-tech.js',
	'techs/flash-tech.js', 'offline/register.js',
	'ui/i18n.js', 'ui/controls.js', 'ui/settings.js', 'ui/remote.js',
	'legacy-player.js'
];

var rules = [
	{ name: 'dot-default', pattern: /\.default\b/, hint: "usar ['default']" },
	{ name: 'dot-catch', pattern: /\.catch\b/, hint: "usar ['catch']" },
	{ name: 'arrow-fn', pattern: /=>/, hint: 'usar function() {}' },
	{ name: 'template-literal', pattern: /`/, hint: 'usar concatenacion de strings' },
	{ name: 'const-let', pattern: /\b(const|let)\s+/, hint: 'usar var' },
	{ name: 'button-type-assign', pattern: /\.type\s*=\s*['"]button['"]/, hint: 'usar LegacyUtils.createButton o setAttribute' },
];

var errors = 0;

bundleFiles.forEach(function(rel) {
	var file = path.join(src, rel);
	var content;
	var lines;
	var i;
	var r;
	var match;

	if (!fs.existsSync(file)) {
		console.error('Falta archivo: ' + rel);
		errors++;
		return;
	}

	content = fs.readFileSync(file, 'utf8');
	lines = content.split(/\r?\n/);

	for (i = 0; i < lines.length; i++) {
		if (/^\s*\/\//.test(lines[i]) || /^\s*\*/.test(lines[i])) {
			continue;
		}
		for (r = 0; r < rules.length; r++) {
			match = rules[r].pattern.exec(lines[i]);
			if (match) {
				console.error(rel + ':' + (i + 1) + ' [' + rules[r].name + '] ' + rules[r].hint);
				errors++;
			}
		}
	}
});

if (errors) {
	console.error('\nIE8 syntax check: ' + errors + ' problema(s)');
	process.exit(1);
}

console.log('IE8 syntax check: OK (' + bundleFiles.length + ' archivos)');
