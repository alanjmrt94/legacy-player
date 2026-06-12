#!/usr/bin/env node
/**
 * Ejecuta la suite QUnit en headless Chromium vía Playwright.
 * Requiere: npm run build:all previo y red para CDN de QUnit.
 */
'use strict';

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
	try {
		browser = await playwright.chromium.launch({ headless: true });
		var page = await browser.newPage();
		await page.goto(TEST_URL, { waitUntil: 'networkidle', timeout: 60000 });
		await waitForQUnit(page);
		var results = await readResults(page);
		var passed = results.total - results.failed;

		console.log('\nBrowser tests (Playwright): ' + passed + ' passed, ' + results.failed + ' failed (' + results.total + ' total)');
		console.log('  ' + results.text + '\n');

		if (results.total === 0) {
			console.error('No se ejecutó ningún test. Revisa red/CDN o dist/legacy-player.js');
			process.exit(1);
		}
		process.exit(results.failed > 0 ? 1 : 0);
	} catch (err) {
		console.error('Error en tests navegador:', err.message || err);
		process.exit(1);
	} finally {
		if (browser) {
			await browser.close();
		}
		if (server) {
			server.kill();
		}
	}
}

main();
