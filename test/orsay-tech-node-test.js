#!/usr/bin/env node
/**
 * Tests Orsay tech + D-pad (Node, mock de plugin / DOM).
 */
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var passed = 0;
var failed = 0;

function assert(condition, message) {
	if (condition) {
		passed++;
		return;
	}
	failed++;
	console.error('FAIL: ' + message);
}

function createDomStub() {
	var elements = {};
	var listeners = {};

	function makeEl(tag) {
		var el = {
			nodeName: String(tag || 'div').toUpperCase(),
			id: '',
			className: '',
			style: {},
			innerHTML: '',
			children: [],
			parentNode: null,
			onclick: null,
			onkeydown: null,
			addEventListener: function(type, fn) {
				var key = type;
				if (!listeners[key]) {
					listeners[key] = [];
				}
				listeners[key].push({ el: el, fn: fn });
			},
			removeEventListener: function() {},
			dispatchEvent: function(event) {
				var list = listeners[event.type] || [];
				var i;
				for (i = 0; i < list.length; i++) {
					if (list[i].el === el) {
						list[i].fn(event);
					}
				}
			},
			setAttribute: function() {},
			appendChild: function(child) {
				child.parentNode = el;
				el.children.push(child);
				el.firstChild = el.children[0] || null;
				return child;
			},
			insertBefore: function(child, ref) {
				var i;
				child.parentNode = el;
				if (!ref) {
					el.children.push(child);
				} else {
					i = el.children.indexOf(ref);
					if (i === -1) {
						el.children.unshift(child);
					} else {
						el.children.splice(i, 0, child);
					}
				}
				el.firstChild = el.children[0] || null;
				if (child.id) {
					elements[child.id] = child;
				}
				return child;
			},
			removeChild: function(child) {
				var i = el.children.indexOf(child);
				if (i !== -1) {
					el.children.splice(i, 1);
				}
				child.parentNode = null;
				el.firstChild = el.children[0] || null;
				return child;
			},
			focus: function() {},
			click: function() {
				if (typeof el.onclick === 'function') {
					el.onclick();
				}
			},
			firstChild: null
		};
		return el;
	}

	var body = makeEl('body');
	var doc = {
		body: body,
		documentElement: makeEl('html'),
		createElement: function(tag) {
			return makeEl(tag);
		},
		createEvent: function() {
			return {
				initEvent: function(type) {
					this.type = type;
				},
				type: ''
			};
		},
		getElementById: function(id) {
			return elements[id] || null;
		},
		_register: function(id, el) {
			el.id = id;
			elements[id] = el;
		}
	};

	return doc;
}

function loadOrsaySandbox() {
	var document = createDomStub();
	var pluginCalls = [];
	var plugin = {
		Execute: function(method) {
			var args = Array.prototype.slice.call(arguments, 1);
			pluginCalls.push({ method: method, args: args });
			if (method === 'InitPlayer') {
				return 1;
			}
			if (method === 'StartPlayback') {
				return 1;
			}
			if (method === 'GetDuration') {
				return 120000;
			}
			return 1;
		},
		Open: function() {},
		Close: function() {},
		OnEvent: null
	};

	var sandbox = {
		window: {},
		document: document,
		navigator: { userAgent: 'Maple 5.1 SmartHub Samsung' },
		XMLHttpRequest: function() {
			this.open = function() {};
			this.send = function() {};
			this.onreadystatechange = null;
		},
		ActiveXObject: function() {
			return plugin;
		},
		console: console,
		pluginCalls: pluginCalls,
		_plugin: plugin
	};
	sandbox.window = sandbox;
	sandbox.window.document = document;
	sandbox.window.navigator = sandbox.navigator;

	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'utils.js'), 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'techs', 'orsay-tech.js'), 'utf8'), sandbox);

	sandbox._attachMockPlugin = function(tech) {
		tech.plugin = plugin;
		tech._mode = 'sef';
		tech._bindPluginEvents();
	};

	return sandbox;
}

(function orsayPlaybackState() {
	var sandbox = loadOrsaySandbox();
	var OrsayTech = sandbox.window.LegacyOrsayTech;
	var container = sandbox.document.createElement('div');
	var tech = new OrsayTech({
		el: container,
		config: { width: 1280, height: 720, orsay: { httpBase: 'http://10.0.2.2:3080/' } }
	});
	var playEvents = 0;
	var displayCalls;

	sandbox._attachMockPlugin(tech);
	tech.hostEl = sandbox.document.createElement('div');
	container.appendChild(tech.hostEl);

	tech.on('play', function() {
		playEvents++;
	});

	tech.setSrc('http://10.0.2.2:3080/demos/video.mp4');

	assert(playEvents === 0, 'setSrc no emite play antes de eventos plugin');
	assert(tech._playing === false, 'setSrc no marca _playing');
	assert(tech._started === false, 'setSrc no marca _started');

	displayCalls = sandbox.pluginCalls.filter(function(c) {
		return c.method === 'SetDisplayArea';
	});
	assert(displayCalls.length >= 1, 'setSrc llama SetDisplayArea');
	assert(
		displayCalls[0].args[2] === 1280 && displayCalls[0].args[3] === 600,
		'SetDisplayArea usa _displaySize (1280x600)'
	);

	tech._onPluginEvent(9, 0, 0);
	assert(tech._started === true, 'evento 9 marca _started');
	assert(playEvents === 0, 'evento 9 no emite play (espera rendering)');

	tech._onPluginEvent(7, 0, 0);
	assert(tech._playing === true, 'evento 7 marca _playing');
	assert(playEvents === 1, 'evento 7 emite play');

	tech.destroy();
}());

(function orsayIsSupported() {
	var sandbox = loadOrsaySandbox();
	assert(sandbox.window.LegacyOrsayTech.isSupported() === true, 'isSupported con UA Maple');
}());

(function orsayInitFailsWithoutPlugin() {
	var sandbox = loadOrsaySandbox();
	var OrsayTech = sandbox.window.LegacyOrsayTech;
	var container = sandbox.document.createElement('div');
	var tech = new OrsayTech({
		el: container,
		config: { width: 1280, height: 720, ui: { lang: 'es' } }
	});
	var initErr = null;

	tech._attachPlugin = function() {
		return false;
	};

	tech.init(function(err) {
		initErr = err;
	});

	assert(!!initErr, 'init falla sin plugin');
	assert(
		String(initErr.message).indexOf('HTML5') !== -1 || String(initErr.message).indexOf('SEF') !== -1,
		'mensaje UX menciona SEF/HTML5'
	);
	assert(typeof tech._ensureHtml5Fallback !== 'function', 'sin fallback HTML5 engañoso');
}());

(function remoteDpadKeys() {
	var document = createDomStub();
	var sandbox = {
		window: {},
		document: document,
		navigator: { userAgent: 'Maple' },
		setInterval: function() { return 1; },
		clearInterval: function() {},
		console: console
	};
	var player;
	var controls;
	var remote;
	var activated = false;
	var seeked = false;
	var btn;

	sandbox.window = sandbox;
	sandbox.window.document = document;
	sandbox.window.setInterval = sandbox.setInterval;
	sandbox.window.clearInterval = sandbox.clearInterval;

	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'utils.js'), 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'ui', 'remote.js'), 'utf8'), sandbox);

	btn = document.createElement('button');
	btn.id = 'js-play';
	btn.click = function() {
		activated = true;
	};
	document._register('js-play', btn);

	player = {
		paused: function() { return true; },
		play: function() {},
		pause: function() {},
		currentTime: function(v) {
			if (typeof v === 'number') {
				seeked = true;
				return v;
			}
			return 10;
		}
	};
	controls = {
		root: document.createElement('div'),
		getFocusableElements: function() {
			return [btn];
		},
		toggleFullscreen: function() {}
	};

	remote = new sandbox.window.LegacyUIRemote(player, controls, {
		ui: { tvNavigation: true }
	});

	remote.handleKey({ keyCode: 29443, preventDefault: function() {} });
	assert(activated === true, 'Enter Maple 29443 activa foco');

	remote.handleKey({ keyCode: 417, preventDefault: function() {} });
	assert(seeked === true, 'FF 417 hace seek');

	remote.destroy();
}());

console.log('\nOrsay/D-pad tests: ' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed > 0 ? 1 : 0);
