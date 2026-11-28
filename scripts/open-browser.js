#!/usr/bin/env node
/**
 * Abre Legacy Player en el navegador del sistema (una sola pestaña).
 */
var url = process.env.LP_URL || 'http://localhost:3000/site/?profile=auto';
var cp = require('child_process');

if (process.platform === 'darwin') {
	cp.exec('open ' + JSON.stringify(url));
} else if (process.platform === 'win32') {
	cp.exec('start "" ' + JSON.stringify(url), { shell: true });
} else {
	cp.exec('xdg-open ' + JSON.stringify(url));
}
