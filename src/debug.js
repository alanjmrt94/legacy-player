/*! @preserve Legacy Player - depuracion compatible IE7/8 */
(function(window) {
	'use strict';

	var LegacyDebug = {
		enabled: false,
		panel: true,
		level: 'info',
		_lines: [],
		_maxLines: 200,
		_panelEl: null,
		_logEl: null
	};

	function ensureConsole() {
		var c = window.console;
		var noop = function() {};
		if (!c) {
			c = {};
			window.console = c;
		}
		if (!c.log) { c.log = noop; }
		if (!c.warn) { c.warn = noop; }
		if (!c.error) { c.error = noop; }
		if (!c.info) { c.info = noop; }
		return c;
	}

	function formatMessage(level, args) {
		var parts = [];
		var i;
		var text;

		parts.push('[' + level + '] ');
		for (i = 0; i < args.length; i++) {
			text = args[i];
			if (text === null) {
				parts.push('null');
			} else if (typeof text === 'undefined') {
				parts.push('undefined');
			} else if (typeof text === 'object') {
				try {
					if (window.JSON && JSON.stringify) {
						parts.push(JSON.stringify(text));
					} else {
						parts.push('[object]');
					}
				} catch (e) {
					parts.push('[object]');
				}
			} else {
				parts.push(String(text));
			}
			if (i < args.length - 1) {
				parts.push(' ');
			}
		}
		return parts.join('');
	}

	function appendToPanel(line) {
		var el;

		if (!LegacyDebug.panel || !LegacyDebug._logEl) {
			return;
		}

		LegacyDebug._lines.push(line);
		if (LegacyDebug._lines.length > LegacyDebug._maxLines) {
			LegacyDebug._lines.shift();
		}

		el = LegacyDebug._logEl;
		el.appendChild(document.createTextNode(line + '\n'));
		el.scrollTop = el.scrollHeight;
	}

	function write(level, args) {
		var consoleRef = ensureConsole();
		var line = formatMessage(level, args);
		var now = new Date();
		var stamp = now.getHours() + ':' + (now.getMinutes() < 10 ? '0' : '') + now.getMinutes() + ':' +
			(now.getSeconds() < 10 ? '0' : '') + now.getSeconds();
		var fullLine = stamp + ' ' + line;

		if (!LegacyDebug.enabled) {
			return;
		}

		appendToPanel(fullLine);

		if (level === 'error' && consoleRef.error) {
			consoleRef.error(fullLine);
		} else if (level === 'warn' && consoleRef.warn) {
			consoleRef.warn(fullLine);
		} else if (consoleRef.log) {
			consoleRef.log(fullLine);
		}
	}

	LegacyDebug.init = function(config) {
		var debugCfg = (config && config.debug) || {};
		var enabled = debugCfg === true || debugCfg.enabled === true;

		LegacyDebug.enabled = enabled;
		LegacyDebug.panel = debugCfg.panel !== false;
		LegacyDebug.level = debugCfg.level || 'info';

		if (!enabled) {
			return;
		}

		try {
			ensureConsole();
			LegacyDebug.ensurePanel();
			LegacyDebug.log('LegacyDebug activo', 'perfil=' + (config.profile || '?'));
		} catch (initErr) {
			ensureConsole();
			if (window.console && console.log) {
				console.log('[LegacyDebug] init fallo: ' + (initErr.message || initErr));
			}
		}
	};

	LegacyDebug.ensurePanel = function() {
		var panel;
		var log;
		var closeBtn;

		if (!LegacyDebug.panel || LegacyDebug._panelEl) {
			return;
		}

		if (!document.body) {
			return;
		}

		panel = document.createElement('div');
		panel.id = 'lp-debug-panel';
		panel.className = 'lp-debug-panel';

		closeBtn = LegacyUtils.createButton('lp-debug-close');
		closeBtn.appendChild(document.createTextNode('x'));
		closeBtn.onclick = function() {
			panel.style.display = 'none';
		};

		log = document.createElement('pre');
		log.id = 'lp-debug-log';
		log.className = 'lp-debug-log';

		panel.appendChild(closeBtn);
		panel.appendChild(document.createTextNode(' Debug Legacy Player '));
		panel.appendChild(log);
		document.body.appendChild(panel);

		LegacyDebug._panelEl = panel;
		LegacyDebug._logEl = log;
	};

	LegacyDebug.log = function() {
		write('log', arguments);
	};

	LegacyDebug.warn = function() {
		write('warn', arguments);
	};

	LegacyDebug.error = function() {
		write('error', arguments);
	};

	LegacyDebug.isEnabled = function() {
		return LegacyDebug.enabled === true;
	};

	window.LegacyDebug = LegacyDebug;
	ensureConsole();
}(window));
