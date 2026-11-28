#!/usr/bin/env node
/**
 * Ejecuta la suite QUnit en headless Chromium vía Playwright.
 * Requiere: npm run build:all previo y red para CDN de QUnit.
 */
'use strict';

var fs = require('fs');
var path = require('path');
var spawn = require('child_process').spawn;

var ROOT = path.join(__dirname, '../..');
var PORT = process.env.LP_TEST_PORT || '3099';
var TEST_URL = 'http://127.0.0.1:' + PORT + '/test/browser/legacy-player-test.html';

function startServer() {
	return new Promise(function(resolve, reject) {
		var proc = spawn(
			process.platform === 'win32' ? 'npx.cmd' : 'npx',
			['serve', ROOT, '-l', PORT, '--no-port-switching'],
			{ stdio: 'ignore', cwd: ROOT }
		);
		proc.on('error', reject);
		setTimeout(function() { resolve(proc); }, 2000);
	});
}

function waitForQUnit(page) {
	return page.waitForFunction(function() {
		var el = document.getElementById('qunit-testresult');
		if (!el || !window.QUnit) {
			return false;
		}
		var text = el.textContent || '';
		return text.indexOf('completed') !== -1;
	}, { timeout: 60000 });
}

function readResults(page) {
	return page.evaluate(function() {
		var el = document.getElementById('qunit-testresult');
		var text = el ? el.textContent : '';
		if (window.QUnit && QUnit.config && QUnit.config.stats) {
			return {
				text: text.replace(/\s+/g, ' ').trim(),
				failed: QUnit.config.stats.bad,
				total: QUnit.config.stats.all
			};
		}
		var completed = text.match(/(\d+)\s+tests\s+completed/);
		var failedMatch = text.match(/(\d+)\s+failed/);
		return {
			text: text.replace(/\s+/g, ' ').trim(),
			failed: failedMatch ? parseInt(failedMatch[1], 10) : 0,
			total: completed ? parseInt(completed[1], 10) : 0
		};
	});
}

function findCachedChromium() {
	var home = process.env.HOME || process.env.USERPROFILE || '';
	var base = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(home, '.cache', 'ms-playwright');
	var entries;
	var i;
	var name;
	var full;
	var candidates = [
		'chrome-linux64/chrome',
		'chrome-linux/chrome',
		'chrome-headless-shell-linux64/chrome-headless-shell'
	];
	var j;
	var exe;

	if (!home && !process.env.PLAYWRIGHT_BROWSERS_PATH) {
		return null;
	}
	try {
		entries = fs.readdirSync(base);
	} catch (e) {
		return null;
	}
	entries = entries.filter(function(entry) {
		return entry.indexOf('chromium') === 0;
	}).sort(function(a, b) {
		// Preferir chromium-NNN (full) sobre chromium_headless_shell-*
		var aHeadless = a.indexOf('chromium_') === 0 ? 1 : 0;
		var bHeadless = b.indexOf('chromium_') === 0 ? 1 : 0;
		if (aHeadless !== bHeadless) {
			return aHeadless - bHeadless;
		}
		return b.localeCompare(a);
	});
	for (i = 0; i < entries.length; i++) {
		name = entries[i];
		for (j = 0; j < candidates.length; j++) {
			full = path.join(base, name, candidates[j]);
			if (fs.existsSync(full)) {
				return full;
			}
		}
	}
	return null;
}

async function launchChromium(playwright) {
	try {
		return await playwright.chromium.launch({ headless: true });
	} catch (err) {
		var exe = findCachedChromium();
		if (!exe) {
			throw err;
		}
		console.warn('Playwright no encontró su Chromium emparejado; usando cache: ' + exe);
		return playwright.chromium.launch({ headless: true, executablePath: exe });
	}
}

async function main() {
	var playwright;
	try {
		playwright = require('playwright');
	} catch (e) {
		console.error('Falta playwright. Ejecuta: npm install');
		process.exit(1);
	}

	var server = await startServer();
	var browser;
	var exitCode = 1;
	try {
		browser = await launchChromium(playwright);
		var page = await browser.newPage();
		await page.goto(TEST_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
		await waitForQUnit(page);
		var results = await readResults(page);
		var passed = results.total - results.failed;

		console.log('\nBrowser tests (Playwright): ' + passed + ' passed, ' + results.failed + ' failed (' + results.total + ' total)');
		console.log('  ' + results.text + '\n');

		if (results.total === 0) {
			console.error('No se ejecutó ningún test. Revisa red/CDN o dist/legacy-player.js');
			exitCode = 1;
		} else {
			exitCode = results.failed > 0 ? 1 : 0;
		}
	} catch (err) {
		console.error('Error en tests navegador:', err.message || err);
		exitCode = 1;
	} finally {
		if (browser) {
			try {
				await browser.close();
			} catch (ignore) {}
		}
		if (server) {
			server.kill('SIGTERM');
		}
	}
	process.exit(exitCode);
}

main();
