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

/*! @preserve Legacy Player - utilidades compartidas */
(function(window) {
	'use strict';

	var LegacyUtils = {};

	LegacyUtils.extend = function(target, source) {
		var key;
		target = target || {};
		source = source || {};
		for (key in source) {
			if (source.hasOwnProperty(key)) {
				if (source[key] && typeof source[key] === 'object' && !LegacyUtils.isArray(source[key])) {
					target[key] = LegacyUtils.extend(target[key] || {}, source[key]);
				} else {
					target[key] = source[key];
				}
			}
		}
		return target;
	};

	/**
	 * Normaliza pistas de subtítulos WebVTT para tech native.
	 * @param {Array|*} tracks
	 * @returns {Array}
	 */
	LegacyUtils.normalizeTextTracks = function(tracks) {
		var list = LegacyUtils.isArray(tracks) ? tracks : [];
		var normalized = [];
		var i;
		var item;
		var entry;

		for (i = 0; i < list.length; i++) {
			item = list[i];
			if (!item || !item.src) {
				continue;
			}
			entry = {
				src: item.src,
				kind: item.kind || 'subtitles',
				srclang: item.srclang || item.lang || 'es',
				label: item.label || item.srclang || ('Track ' + (i + 1)),
				'default': !!item['default']
			};
			normalized.push(entry);
		}

		return normalized;
	};

	/**
	 * Índice de la pista marcada como default, o -1.
	 */
	LegacyUtils.defaultTextTrackIndex = function(tracks) {
		var i;
		for (i = 0; i < tracks.length; i++) {
			if (tracks[i]['default']) {
				return i;
			}
		}
		return tracks.length ? 0 : -1;
	};

	/**
	 * Carga JSON vía XHR o XDomainRequest (IE8 cross-domain).
	 */
	LegacyUtils.isCrossOriginUrl = function(url) {
		var anchor;
		var loc = window.location;
		var port;
		var locPort;

		if (!url || !loc || !loc.protocol) {
			return false;
		}

		anchor = document.createElement('a');
		anchor.href = url;

		if (!anchor.protocol || anchor.protocol === ':' || anchor.protocol === 'file:') {
			return false;
		}

		port = anchor.port || (anchor.protocol === 'https:' ? '443' : '80');
		locPort = loc.port || (loc.protocol === 'https:' ? '443' : '80');

		if (anchor.protocol !== loc.protocol) {
			return true;
		}
		if ((anchor.hostname || '').toLowerCase() !== (loc.hostname || '').toLowerCase()) {
			return true;
		}
		return port !== locPort;
	};

	LegacyUtils.formatNotice = function(template, vars) {
		var key;
		var out = template || '';

		if (!vars) {
			return out;
		}

		for (key in vars) {
			if (vars.hasOwnProperty(key)) {
				out = out.replace(new RegExp('\\{' + key + '\\}', 'g'), String(vars[key]));
			}
		}
		return out;
	};

	LegacyUtils._legacyNoticeFallback = {
		legacyNoticeDocMode: 'Modo documento IE{mode} demasiado antiguo para este reproductor. Use DOCTYPE HTML5 y modo IE8 estandar (meta X-UA-Compatible IE=8). Detectado: motor IE{mode}.',
		legacyNoticeNoSwf: 'IE7/8 sin video HTML5. Para YouTube o MP4 active Flash/SWF: ?profile=ie8&swf=1 (requiere Adobe Flash Player). Sin Flash use IE9+ o MP4 via proxy LAN.',
		legacyNoticeNoFlash: 'IE7/8: ?swf=1 activo pero no se detecto Adobe Flash Player. Instale Flash Player o use IE9+ con MP4.'
	};

	LegacyUtils._legacyNoticeText = function(key, lang, vars) {
		var template;

		if (window.LegacyI18n && window.LegacyI18n.t) {
			template = window.LegacyI18n.t(key, lang);
		} else {
			template = LegacyUtils._legacyNoticeFallback[key] || key;
		}

		return LegacyUtils.formatNotice(template, vars);
	};

	LegacyUtils.loadJson = function(url, callback) {
		var useXdr = LegacyUtils.isCrossOriginUrl(url) && window.XDomainRequest;
		var xdr;
		var xhr;

		if (useXdr) {
			xdr = new window.XDomainRequest();
			xdr.onload = function() {
				try {
					if (!window.JSON || !JSON.parse) {
						callback(new Error('JSON no disponible en este navegador'));
						return;
					}
					callback(null, JSON.parse(xdr.responseText));
				} catch (err) {
					callback(err || new Error('JSON invalido'));
				}
			};
			xdr.onerror = function() {
				callback(new Error('Error de red al cargar ' + url));
			};
			xdr.ontimeout = function() {
				callback(new Error('Tiempo de espera agotado al cargar ' + url));
			};
			xdr.timeout = 30000;
			xdr.open('GET', url);
			xdr.send();
			return;
		}

		xhr = new XMLHttpRequest();

		xhr.open('GET', url, true);
		xhr.onreadystatechange = function() {
			var text;
			if (xhr.readyState !== 4) {
				return;
			}
			if (xhr.status >= 200 && xhr.status < 300 || (xhr.status === 0 && xhr.responseText)) {
				try {
					if (!window.JSON || !JSON.parse) {
						callback(new Error('JSON no disponible en este navegador'));
						return;
					}
					text = xhr.responseText;
					callback(null, JSON.parse(text));
				} catch (err) {
					callback(err || new Error('JSON invalido'));
				}
				return;
			}
			callback(new Error('No se pudo cargar config: HTTP ' + xhr.status));
		};
		xhr.onerror = function() {
			callback(new Error('Error de red al cargar ' + url));
		};
		xhr.send(null);
	};

	LegacyUtils.getFullscreenElement = function() {
		var doc = document;
		return doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement || null;
	};

	LegacyUtils.isFullscreen = function() {
		return !!LegacyUtils.getFullscreenElement();
	};

	LegacyUtils.isPictureInPictureSupported = function() {
		var video = document.createElement('video');
		return !!(document.pictureInPictureEnabled && video.requestPictureInPicture);
	};

	LegacyUtils.isInPictureInPicture = function() {
		return !!document.pictureInPictureElement;
	};

	LegacyUtils.requestPictureInPicture = function(container) {
		var video;
		var root = container || document;
		var req;

		if (!LegacyUtils.isPictureInPictureSupported()) {
			return false;
		}

		video = root.querySelector ? root.querySelector('video') : null;
		if (!video) {
			return false;
		}

		req = video.requestPictureInPicture();
		if (req && typeof req['catch'] === 'function') {
			req['catch'](function() {});
		}
		return true;
	};

	LegacyUtils.exitPictureInPicture = function() {
		if (document.exitPictureInPicture) {
			document.exitPictureInPicture();
			return true;
		}
		return false;
	};

	LegacyUtils.isCastAvailable = function() {
		return !!(window.chrome && window.chrome.cast && window.chrome.cast.isAvailable);
	};

	LegacyUtils.CAST_SENDER_URL = 'https://www.gstatic.com/cv/js/sender/v1/cast_sender.js';

	/**
	 * Carga el sender Cast de Google (Chrome/Edge). Callback(err).
	 */
	LegacyUtils.loadCastSender = function(callback) {
		var done = typeof callback === 'function' ? callback : function() {};

		if (LegacyUtils.isCastAvailable()) {
			done(null);
			return;
		}

		if (typeof window === 'undefined' || !window.document) {
			done(new Error('cast-no-window'));
			return;
		}

		window['__onGCastApiAvailable'] = function(isAvailable) {
			if (isAvailable && LegacyUtils.isCastAvailable()) {
				done(null);
			} else {
				done(new Error('cast-unavailable'));
			}
		};

		LegacyUtils.loadScript(LegacyUtils.CAST_SENDER_URL, function(err) {
			if (err) {
				done(err);
				return;
			}
			if (LegacyUtils.isCastAvailable()) {
				done(null);
			}
			/* Si el script cargó pero la API aún no, __onGCastApiAvailable resolverá. */
		});
	};

	/**
	 * Pide una sesión Cast (chrome.cast.requestSession). Callback(err, session).
	 */
	LegacyUtils.requestCastSession = function(callback) {
		var done = typeof callback === 'function' ? callback : function() {};
		var castApi;

		if (!LegacyUtils.isCastAvailable()) {
			done(new Error('cast-unavailable'));
			return;
		}

		castApi = window.chrome.cast;
		try {
			castApi.requestSession(
				function(session) {
					done(null, session);
				},
				function(err) {
					done(err || new Error('cast-session-failed'));
				}
			);
		} catch (ex) {
			done(ex);
		}
	};

	LegacyUtils.requestFullscreen = function(el) {
		var video;
		var fn;
		var result;

		if (!el) {
			return false;
		}

		fn = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
		if (fn) {
			try {
				result = fn.call(el);
				if (result && typeof result['catch'] === 'function') {
					result['catch'](function() {});
				}
				return true;
			} catch (ignore) {}
		}

		video = el.querySelector ? el.querySelector('video') : null;
		if (video && video.webkitEnterFullscreen) {
			try {
				video.webkitEnterFullscreen();
				return true;
			} catch (ignoreVideo) {}
		}

		return false;
	};

	LegacyUtils.exitFullscreen = function() {
		var exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
		if (exit) {
			try {
				exit.call(document);
				return true;
			} catch (ignore) {}
		}
		return false;
	};

	LegacyUtils.toggleFullscreen = function(el) {
		if (LegacyUtils.isFullscreen()) {
			return LegacyUtils.exitFullscreen();
		}
		return LegacyUtils.requestFullscreen(el);
	};

	LegacyUtils.isArray = function(value) {
		return Object.prototype.toString.call(value) === '[object Array]';
	};

	LegacyUtils.bind = function(fn, context) {
		if (typeof fn !== 'function') {
			throw new TypeError('LegacyUtils.bind: primer argumento debe ser funcion');
		}
		if (fn.bind) {
			return fn.bind(context);
		}
		return function() {
			return fn.apply(context, arguments);
		};
	};

	LegacyUtils.trimString = function(value) {
		var text = (value === null || typeof value === 'undefined') ? '' : String(value);
		if (String.prototype.trim) {
			return text.trim();
		}
		return text.replace(/^\s+|\s+$/g, '');
	};

	LegacyUtils.addEvent = function(target, type, listener) {
		if (target.addEventListener) {
			target.addEventListener(type, listener, false);
		} else if (target.attachEvent) {
			target.attachEvent('on' + type, listener);
		}
	};

	LegacyUtils.removeEvent = function(target, type, listener) {
		if (target.removeEventListener) {
			target.removeEventListener(type, listener, false);
		} else if (target.detachEvent) {
			target.detachEvent('on' + type, listener);
		}
	};

	LegacyUtils.dispatchEvent = function(target, type, detail) {
		var event;
		if (document.createEvent) {
			event = document.createEvent('Event');
			event.initEvent(type, true, true);
			if (detail) {
				event.detail = detail;
			}
			target.dispatchEvent(event);
		} else if (document.createEventObject) {
			event = document.createEventObject();
			event.type = type;
			if (detail) {
				event.detail = detail;
			}
			target.fireEvent('on' + type, event);
		}
	};

	/**
	 * Detecta el tipo de fuente a partir de una URL o identificador.
	 * @returns {'youtube'|'vimeo'|'dailymotion'|'hls'|'native'|'unknown'}
	 */
	LegacyUtils.detectSourceType = function(src) {
		var value = LegacyUtils.trimString(src);
		var youtubePattern = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/;
		var vimeoPattern = /(?:vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/|)?|player\.vimeo\.com\/video\/)(\d+)/;
		var dailymotionPattern = /(?:dailymotion\.com\/(?:video|embed\/video)\/|dai\.ly\/)([a-zA-Z0-9]+)/;
		var match;

		if (!value) {
			return 'unknown';
		}

		match = value.match(youtubePattern);
		if (match && match[1]) {
			return 'youtube';
		}

		match = value.match(vimeoPattern);
		if (match && match[1]) {
			return 'vimeo';
		}

		match = value.match(dailymotionPattern);
		if (match && match[1]) {
			return 'dailymotion';
		}

		if (/\.m3u8(\?|#|$)/i.test(value)) {
			return 'hls';
		}

		if (/^blob:/.test(value) || /^file:/.test(value)) {
			return 'native';
		}

		if (/\.(mp4|webm|ogv|ogg|m4v|mov)(\?|#|$)/i.test(value)) {
			return 'native';
		}

		if (/^https?:\/\//.test(value)) {
			return 'native';
		}

		return 'native';
	};

	LegacyUtils.extractVimeoId = function(src) {
		var value = LegacyUtils.trimString(src);
		var patterns = [
			/(?:vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/|)?|player\.vimeo\.com\/video\/)(\d+)/,
			/^(\d{6,})$/
		];
		var i;
		var match;

		for (i = 0; i < patterns.length; i++) {
			match = value.match(patterns[i]);
			if (match && match[1]) {
				return match[1];
			}
		}

		return value;
	};

	LegacyUtils.extractDailymotionId = function(src) {
		var value = LegacyUtils.trimString(src);
		var patterns = [
			/(?:dailymotion\.com\/(?:video|embed\/video)\/|dai\.ly\/)([a-zA-Z0-9]+)/,
			/^([a-zA-Z0-9]{5,})$/
		];
		var i;
		var match;

		for (i = 0; i < patterns.length; i++) {
			match = value.match(patterns[i]);
			if (match && match[1]) {
				return match[1];
			}
		}

		return value;
	};

	LegacyUtils.getMimeTypeForSrc = function(src) {
		var value = (src || '').toString().toLowerCase();
		if (/\.webm(\?|#|$)/.test(value)) {
			return 'video/webm';
		}
		if (/\.(ogv|ogg)(\?|#|$)/.test(value)) {
			return 'video/ogg';
		}
		if (/\.m3u8(\?|#|$)/.test(value)) {
			return 'application/vnd.apple.mpegurl';
		}
		return 'video/mp4';
	};

	LegacyUtils.canPlaySrc = function(src) {
		var video;
		var mime;
		var result;

		if (!src || !document.createElement) {
			return true;
		}

		if (/^blob:|^file:/.test(src)) {
			return true;
		}

		video = document.createElement('video');
		if (!video.canPlayType) {
			return true;
		}

		mime = LegacyUtils.getMimeTypeForSrc(src);
		result = video.canPlayType(mime);
		return result === 'probably' || result === 'maybe';
	};

	LegacyUtils.extractYouTubeId = function(src) {
		var value = LegacyUtils.trimString(src);
		var patterns = [
			/(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/,
			/^([a-zA-Z0-9_-]{11})$/
		];
		var i;
		var match;

		for (i = 0; i < patterns.length; i++) {
			match = value.match(patterns[i]);
			if (match && match[1]) {
				return match[1];
			}
		}

		return value;
	};

	LegacyUtils.createElement = function(tagName, className) {
		var el = document.createElement(tagName);
		if (className) {
			el.className = className;
		}
		return el;
	};

	/**
	 * Boton seguro IE7/8: no usar btn.type = 'button' (SCRIPT445).
	 */
	LegacyUtils.createButton = function(className) {
		var btn = document.createElement('button');
		btn.setAttribute('type', 'button');
		if (className) {
			btn.className = className;
		}
		return btn;
	};

	/**
	 * Input con tipo compatible IE8 (range -> text).
	 */
	LegacyUtils.setInputType = function(input, typeName) {
		var safeType = typeName || 'text';

		if (LegacyUtils.preferSliderButtons && LegacyUtils.preferSliderButtons() && safeType === 'range') {
			safeType = 'text';
		} else if (LegacyUtils.isIE8OrBelow && LegacyUtils.isIE8OrBelow() && safeType === 'range') {
			safeType = 'text';
		}

		try {
			input.setAttribute('type', safeType);
		} catch (e1) {
			try {
				input.type = safeType;
			} catch (e2) {
				input.type = 'text';
			}
		}

		return input;
	};

	/**
	 * IE8/9: sliders range degradados a botones +/-.
	 */
	LegacyUtils.preferSliderButtons = function(userAgent) {
		var version = LegacyUtils.getEffectiveIEVersion(userAgent);
		return version !== null && version <= 9;
	};

	/**
	 * URL SWF YouTube segura en paginas HTTPS (evita mixed content).
	 */
	LegacyUtils.getYouTubeSwfEmbedUrl = function(videoId, playerId) {
		var protocol = 'https:';

		if (typeof window !== 'undefined' && window.location && window.location.protocol === 'http:') {
			protocol = 'http:';
		}

		return protocol + '//www.youtube.com/v/' + videoId +
			'?wmode=opaque&fs=0&enablejsapi=1&version=3&playerapiid=' + playerId;
	};

	/**
	 * Control deslizante o stepper (IE8/9).
	 */
	LegacyUtils.createSliderControl = function(options) {
		var cfg = options || {};
		var min = cfg.min !== undefined ? cfg.min : 0;
		var max = cfg.max !== undefined ? cfg.max : 100;
		var step = cfg.step !== undefined ? cfg.step : 10;
		var value = cfg.value !== undefined ? cfg.value : max;
		var api = { isStepper: false, _value: value, _onChange: null };

		function clamp(v) {
			var n = parseInt(v, 10);
			if (isNaN(n)) {
				n = min;
			}
			return Math.max(min, Math.min(max, n));
		}

		if (LegacyUtils.preferSliderButtons()) {
			api.isStepper = true;
			api.root = LegacyUtils.createElement('div', 'lp-stepper' + (cfg.className ? ' ' + cfg.className : ''));
			api.btnDec = LegacyUtils.createButton('lp-btn lp-stepper-btn lp-stepper-dec');
			api.label = LegacyUtils.createElement('span', 'lp-stepper-label');
			api.btnInc = LegacyUtils.createButton('lp-btn lp-stepper-btn lp-stepper-inc');
			api.btnDec.innerHTML = cfg.decLabel || '&#8722;';
			api.btnInc.innerHTML = cfg.incLabel || '+';
			if (cfg.decTitle) {
				api.btnDec.setAttribute('title', cfg.decTitle);
			}
			if (cfg.incTitle) {
				api.btnInc.setAttribute('title', cfg.incTitle);
			}

			api._render = function() {
				api.label.innerHTML = cfg.formatValue
					? cfg.formatValue(api._value)
					: String(api._value);
			};

			api._apply = function(v, fire) {
				api._value = clamp(v);
				api._render();
				if (fire && api._onChange) {
					api._onChange(api._value);
				}
			};

			api.getValue = function() {
				return api._value;
			};
			api.setValue = function(v) {
				api._apply(v, false);
			};
			api.onChange = function(cb) {
				api._onChange = cb;
			};
			api.getFocusables = function() {
				return [api.btnDec, api.btnInc];
			};

			LegacyUtils.addEvent(api.btnDec, 'click', function() {
				api._apply(api._value - step, true);
			});
			LegacyUtils.addEvent(api.btnInc, 'click', function() {
				api._apply(api._value + step, true);
			});

			api.root.appendChild(api.btnDec);
			api.root.appendChild(api.label);
			api.root.appendChild(api.btnInc);
			api._apply(value, false);
			return api;
		}

		api.input = document.createElement('input');
		LegacyUtils.setInputType(api.input, 'range');
		if (cfg.className) {
			api.input.className = cfg.className;
		}
		api.input.min = min;
		api.input.max = max;
		api.input.value = value;
		if (cfg.ariaLabel) {
			api.input.setAttribute('aria-label', cfg.ariaLabel);
		}

		api.root = api.input;
		api.getValue = function() {
			return parseInt(api.input.value, 10) || 0;
		};
		api.setValue = function(v) {
			api.input.value = v;
		};
		api.onChange = function(cb) {
			api._onChange = cb;
			LegacyUtils.addEvent(api.input, 'change', function() {
				if (api._onChange) {
					api._onChange(api.getValue());
				}
			});
		};
		api.getFocusables = function() {
			return [api.input];
		};
		return api;
	};

	LegacyUtils.formatTime = function(seconds) {
		var total = Math.max(0, parseInt(seconds, 10) || 0);
		var minutes = Math.floor(total / 60);
		var secs = total % 60;
		return minutes + ':' + (secs < 10 ? '0' : '') + secs;
	};

	LegacyUtils.getIEVersion = function(userAgent) {
		var ua = (userAgent || (typeof navigator !== 'undefined' && navigator.userAgent) || '').toString();
		var match = ua.match(/MSIE\s+([\d.]+)/i);

		if (match && match[1]) {
			return parseInt(match[1], 10);
		}
		if (/Trident\/[\d.]+/.test(ua)) {
			match = ua.match(/rv:([\d.]+)/i);
			if (match && match[1]) {
				return parseInt(match[1], 10);
			}
		}
		return null;
	};

	/**
	 * Modo de documento Trident (IE8-11). En IE11 con emulacion IE8 devuelve 8.
	 */
	LegacyUtils.getDocumentMode = function() {
		var mode;

		if (typeof document === 'undefined' || !document.documentMode) {
			return null;
		}

		mode = parseInt(document.documentMode, 10);
		return isNaN(mode) ? null : mode;
	};

	/**
	 * UA, modo de documento y motor efectivo (Trident).
	 * El motor (documentMode) define el comportamiento; el UA solo identifica.
	 */
	LegacyUtils.getIECompatibilityInfo = function(userAgent) {
		var uaVersion = LegacyUtils.getIEVersion(userAgent);
		var docMode = LegacyUtils.getDocumentMode();
		var engineVersion = docMode !== null ? docMode : uaVersion;
		var isMismatch = uaVersion !== null && docMode !== null && uaVersion !== docMode;

		return {
			uaVersion: uaVersion,
			documentMode: docMode,
			engineVersion: engineVersion,
			isMismatch: isMismatch
		};
	};

	/**
	 * Version del motor IE que ejecuta la pagina (documentMode o UA).
	 */
	LegacyUtils.getEffectiveIEVersion = function(userAgent) {
		var info = LegacyUtils.getIECompatibilityInfo(userAgent);
		return info.engineVersion;
	};

	LegacyUtils.isIE8OrBelow = function(userAgent) {
		var version = LegacyUtils.getEffectiveIEVersion(userAgent);
		return version !== null && version <= 8;
	};

	LegacyUtils.isLegacyIE = function() {
		var version = LegacyUtils.getIEVersion();
		if (version !== null) {
			return version <= 8 || (version >= 9 && version <= 10);
		}
		return false;
	};

	LegacyUtils.isSwfEnabled = function(config) {
		var features = (config && config.features) || {};

		if (features.swf === false) {
			return false;
		}
		if (features.flash === false) {
			return false;
		}
		return true;
	};

	LegacyUtils.shouldUseYoutubeCompat = function(config) {
		if (!LegacyUtils.isSwfEnabled(config)) {
			return false;
		}
		if (!LegacyUtils.isIE8OrBelow()) {
			return false;
		}
		return true;
	};

	LegacyUtils.supportsHtml5Video = function() {
		var video;

		if (typeof document === 'undefined' || !document.createElement) {
			return false;
		}
		try {
			video = document.createElement('video');
			return !!(video && video.canPlayType && video.canPlayType('video/mp4'));
		} catch (e) {
			return false;
		}
	};

	LegacyUtils.isDocumentModeTooLow = function() {
		var mode = LegacyUtils.getDocumentMode();
		if (mode === null) {
			return false;
		}
		return mode < 8;
	};

	/**
	 * Estado de la ruta YouTube SWF en IE8 (diagnostico / debug).
	 */
	LegacyUtils.getYoutubeIe8Readiness = function(config) {
		return {
			ie8: LegacyUtils.isIE8OrBelow(),
			documentMode: LegacyUtils.getDocumentMode(),
			documentModeOk: !LegacyUtils.isDocumentModeTooLow(),
			swfEnabled: LegacyUtils.isSwfEnabled(config),
			hasFlash: LegacyUtils.hasFlashPlugin(),
			hasSwfobject: !!(typeof window !== 'undefined' && window.swfobject && window.swfobject.embedSWF),
			hasYoutubeApi: !!(typeof window !== 'undefined' && typeof window.youtube === 'function')
		};
	};

	LegacyUtils.formatYoutubeSwfError = function(detail) {
		var parts = [
			'YouTube en IE7/8 requiere Adobe Flash y ?swf=1 (html5-youtube + SWF).'
		];
		if (detail) {
			parts.push(detail);
		}
		parts.push('YouTube retiro Flash en 2017; muchos videos ya no reproducen. Pruebe MP4 o un proxy LAN.');
		return parts.join(' ');
	};

	/**
	 * Mensaje de aviso para IE7/8 sin capacidad de reproducción (sin Flash/SWF).
	 * Retorna null si no aplica o si el entorno puede reproducir.
	 */
	LegacyUtils.getLegacyPlaybackNotice = function(config, userAgent, lang) {
		var swfOn;
		var hasFlash;
		var mode;
		var uiLang = lang || (config && config.ui && config.ui.lang) || 'es';

		if (!LegacyUtils.isIE8OrBelow(userAgent)) {
			return null;
		}

		if (LegacyUtils.isDocumentModeTooLow()) {
			mode = LegacyUtils.getDocumentMode();
			return LegacyUtils._legacyNoticeText('legacyNoticeDocMode', uiLang, { mode: mode });
		}

		/* IE Ability emula UA IE7/8 pero el motor puede tener <video> (MP4 funciona). */
		if (LegacyUtils.supportsHtml5Video()) {
			return null;
		}

		swfOn = LegacyUtils.isSwfEnabled(config);
		hasFlash = LegacyUtils.hasFlashPlugin();

		if (swfOn && hasFlash) {
			return null;
		}

		if (!swfOn) {
			return LegacyUtils._legacyNoticeText('legacyNoticeNoSwf', uiLang);
		}

		return LegacyUtils._legacyNoticeText('legacyNoticeNoFlash', uiLang);
	};

	LegacyUtils.shouldShowLegacyNotice = function(config) {
		var ui = (config && config.ui) || {};

		if (ui.legacyNotice === false) {
			return false;
		}
		return LegacyUtils.getLegacyPlaybackNotice(config) !== null;
	};

	LegacyUtils.hasFlashPlugin = function() {
		var mimeTypes;
		var i;

		if (typeof navigator.plugins !== 'undefined' && navigator.plugins.length) {
			mimeTypes = navigator.mimeTypes;
			if (mimeTypes && mimeTypes['application/x-shockwave-flash']) {
				return !!mimeTypes['application/x-shockwave-flash'].enabledPlugin;
			}
			for (i = 0; i < navigator.plugins.length; i++) {
				if (/Shockwave Flash/i.test(navigator.plugins[i].name)) {
					return true;
				}
			}
		}

		try {
			return !!new ActiveXObject('ShockwaveFlash.ShockwaveFlash');
		} catch (e) {
			return false;
		}
	};

	/**
	 * Crea URL de objeto para archivos locales; fallback FileReader en IE9 sin createObjectURL.
	 */
	LegacyUtils.createObjectUrl = function(file, callback) {
		if (window.URL && URL.createObjectURL) {
			callback(null, URL.createObjectURL(file));
			return;
		}
		if (window.webkitURL && webkitURL.createObjectURL) {
			callback(null, webkitURL.createObjectURL(file));
			return;
		}
		if (window.FileReader) {
			var reader = new FileReader();
			reader.onload = function() {
				callback(null, reader.result);
			};
			reader.onerror = function() {
				callback(new Error('No se pudo leer el archivo local.'));
			};
			reader.readAsDataURL(file);
			return;
		}
		callback(new Error('Este navegador no soporta archivos locales.'));
	};

	LegacyUtils.revokeObjectUrl = function(url) {
		if (!url || /^data:/.test(url)) {
			return;
		}
		if (window.URL && URL.revokeObjectURL) {
			URL.revokeObjectURL(url);
		} else if (window.webkitURL && webkitURL.revokeObjectURL) {
			webkitURL.revokeObjectURL(url);
		}
	};

	LegacyUtils.getScriptBase = function(filename) {
		var scripts;
		var i;
		var src;
		var marker = filename || 'legacy-player';

		if (!document || !document.getElementsByTagName) {
			return '';
		}

		scripts = document.getElementsByTagName('script');

		for (i = scripts.length - 1; i >= 0; i--) {
			src = scripts[i].src;
			if (src && src.indexOf(marker) !== -1) {
				return src.substring(0, src.lastIndexOf('/') + 1);
			}
		}
		return '';
	};

	LegacyUtils.getPolyfillVendorBase = function() {
		var scriptBase = LegacyUtils.getScriptBase('legacy-player');
		if (scriptBase.indexOf('/dist/') !== -1 || scriptBase.indexOf('\\dist\\') !== -1) {
			return scriptBase.replace(/dist[\/\\]$/, 'src/polyfills/vendor/');
		}
		return 'src/polyfills/vendor/';
	};

	LegacyUtils.getPageOrigin = function() {
		var loc = window.location;
		if (loc.origin) {
			return loc.origin;
		}
		return loc.protocol + '//' + loc.hostname + (loc.port ? ':' + loc.port : '');
	};

	LegacyUtils.isFirefox = function() {
		return /Firefox\//i.test(navigator.userAgent || '');
	};

	LegacyUtils.getYouTubeHost = function(config) {
		var ytConfig = (config && config.youtube) || {};
		if (ytConfig.host) {
			return ytConfig.host;
		}
		if (ytConfig.privacyEnhanced || LegacyUtils.isFirefox()) {
			return 'https://www.youtube-nocookie.com';
		}
		return 'https://www.youtube.com';
	};

	LegacyUtils.loadScript = function(src, callback) {
		var script = document.createElement('script');
		var done = false;
		var head = document.head || document.getElementsByTagName('head')[0] || document.body;

		function finish(err) {
			if (done) {
				return;
			}
			done = true;
			if (callback) {
				callback(err || null);
			}
		}

		script.src = src;
		script.onload = function() {
			finish(null);
		};
		script.onerror = function() {
			finish(new Error('No se pudo cargar: ' + src));
		};
		script.onreadystatechange = function() {
			var state = script.readyState;
			if (state === 'loaded' || state === 'complete') {
				script.onreadystatechange = null;
				finish(null);
			}
		};
		head.appendChild(script);
	};

	LegacyUtils.loadScriptsSequential = function(urls, callback) {
		var index = 0;

		function next(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			if (index >= urls.length) {
				if (callback) {
					callback(null);
				}
				return;
			}
			LegacyUtils.loadScript(urls[index], function(error) {
				if (error) {
					next(error);
					return;
				}
				index++;
				next(null);
			});
		}

		next(null);
	};

	LegacyUtils._vimeoApiLoaded = false;
	LegacyUtils._vimeoApiCallbacks = [];

	LegacyUtils.loadVimeoApi = function(callback) {
		if (window.Vimeo && window.Vimeo.Player) {
			callback(null);
			return;
		}

		if (LegacyUtils._vimeoApiLoaded) {
			LegacyUtils._vimeoApiCallbacks.push(callback);
			return;
		}

		LegacyUtils._vimeoApiLoaded = true;
		LegacyUtils._vimeoApiCallbacks = [callback];

		LegacyUtils.loadScript('https://player.vimeo.com/api/player.js', function(err) {
			var cbs = LegacyUtils._vimeoApiCallbacks;
			var i;
			LegacyUtils._vimeoApiCallbacks = [];
			for (i = 0; i < cbs.length; i++) {
				cbs[i](err);
			}
		});
	};

	LegacyUtils._dmApiLoaded = false;
	LegacyUtils._dmApiCallbacks = [];

	LegacyUtils.loadDailymotionApi = function(config, callback) {
		var dmConfig = config || {};
		var scriptUrl = dmConfig.apiScript || 'https://api.dmcdn.net/all.js';

		if (window.DM && window.DM.player) {
			callback(null);
			return;
		}

		if (LegacyUtils._dmApiLoaded) {
			LegacyUtils._dmApiCallbacks.push(callback);
			return;
		}

		LegacyUtils._dmApiLoaded = true;
		LegacyUtils._dmApiCallbacks = [callback];

		LegacyUtils.loadScript(scriptUrl, function(err) {
			var cbs = LegacyUtils._dmApiCallbacks;
			var i;
			LegacyUtils._dmApiCallbacks = [];
			for (i = 0; i < cbs.length; i++) {
				cbs[i](err);
			}
		});
	};

	LegacyUtils._hlsScriptLoading = false;
	LegacyUtils._hlsScriptCallbacks = [];

	LegacyUtils.loadHlsJs = function(scriptUrl, callback) {
		if (window.Hls) {
			callback(null);
			return;
		}

		if (LegacyUtils._hlsScriptLoading) {
			LegacyUtils._hlsScriptCallbacks.push(callback);
			return;
		}

		LegacyUtils._hlsScriptLoading = true;
		LegacyUtils._hlsScriptCallbacks = [callback];

		LegacyUtils.loadScript(scriptUrl, function(err) {
			var cbs = LegacyUtils._hlsScriptCallbacks;
			var i;
			LegacyUtils._hlsScriptLoading = false;
			LegacyUtils._hlsScriptCallbacks = [];
			for (i = 0; i < cbs.length; i++) {
				cbs[i](err);
			}
		});
	};

	LegacyUtils._ytApiStatus = undefined;
	LegacyUtils._ytApiCallbacks = [];

	LegacyUtils.loadYouTubeIframeApi = function(callback) {
		var status = LegacyUtils._ytApiStatus;
		var callbacks;
		var i;
		var prevReady;
		var script;
		var firstScript;

		if (window.YT && window.YT.Player) {
			callback();
			return;
		}

		if (status === undefined) {
			LegacyUtils._ytApiCallbacks = [callback];
			LegacyUtils._ytApiStatus = 1;

			prevReady = window.onYouTubeIframeAPIReady;
			window.onYouTubeIframeAPIReady = function() {
				LegacyUtils._ytApiStatus = 2;
				callbacks = LegacyUtils._ytApiCallbacks;
				LegacyUtils._ytApiCallbacks = [];

				if (typeof prevReady === 'function') {
					prevReady();
				}

				for (i = 0; i < callbacks.length; i++) {
					callbacks[i]();
				}
			};

			script = document.createElement('script');
			script.src = 'https://www.youtube.com/iframe_api';
			script.onerror = function() {
				LegacyUtils._ytApiStatus = undefined;
				callbacks = LegacyUtils._ytApiCallbacks;
				LegacyUtils._ytApiCallbacks = [];
				for (i = 0; i < callbacks.length; i++) {
					callbacks[i](new Error('No se pudo cargar la YouTube iframe API.'));
				}
			};
			firstScript = document.getElementsByTagName('script')[0];
			if (firstScript && firstScript.parentNode) {
				firstScript.parentNode.insertBefore(script, firstScript);
			} else {
				document.body.appendChild(script);
			}
		} else if (status === 1) {
			LegacyUtils._ytApiCallbacks.push(callback);
		} else {
			callback();
		}
	};

	window.LegacyUtils = LegacyUtils;
}(window));

/*! @preserve Legacy Player - detección de plataforma y perfil */
(function(window, LegacyUtils) {
	'use strict';

	var PROFILE_ORDER = [
		'ie8',
		'samsung-orsay',
		'samsung-tizen',
		'android-legacy',
		'samsung-tv',
		'minimal'
	];

	function parseAndroidVersion(ua) {
		var match = ua.match(/Android\s+([\d.]+)/i);
		if (!match || !match[1]) {
			return null;
		}
		return parseFloat(match[1]);
	}

	function parseMsieVersion(ua) {
		var match = ua.match(/MSIE\s+([\d.]+)/i);
		if (match && match[1]) {
			return parseInt(match[1], 10);
		}
		if (/Trident\/[\d.]+/.test(ua)) {
			match = ua.match(/rv:([\d.]+)/i);
			if (match && match[1]) {
				return parseInt(match[1], 10);
			}
		}
		return null;
	}

	function detectCapabilities() {
		var caps = {
			touch: false,
			html5Video: false,
			hlsNative: false,
			coarsePointer: false,
			tvLike: false,
			lowMemory: false
		};
		var video;
		var nav = typeof navigator !== 'undefined' ? navigator : null;

		if (typeof window !== 'undefined' && ('ontouchstart' in window || (nav && nav.maxTouchPoints > 0))) {
			caps.touch = true;
		}

		if (LegacyUtils.supportsHtml5Video) {
			caps.html5Video = LegacyUtils.supportsHtml5Video();
		}

		if (caps.html5Video && typeof document !== 'undefined') {
			video = document.createElement('video');
			if (video.canPlayType && video.canPlayType('application/vnd.apple.mpegurl') !== '') {
				caps.hlsNative = true;
			}
		}

		if (nav && nav.deviceMemory && nav.deviceMemory <= 2) {
			caps.lowMemory = true;
		}

		if (typeof window !== 'undefined' && window.matchMedia) {
			try {
				caps.coarsePointer = window.matchMedia('(pointer: coarse)').matches;
				caps.tvLike = window.matchMedia('(hover: none) and (min-width: 720px)').matches;
			} catch (ignoreMatch) {}
		}

		return caps;
	}

	function detectPlatform(userAgent) {
		var ua = (userAgent || (typeof navigator !== 'undefined' && navigator.userAgent) || '').toString();
		var info = {
			ua: ua,
			platform: 'desktop',
			os: 'unknown',
			osVersion: null,
			device: 'unknown',
			isTV: false,
			isMobile: false,
			isLegacyIE: false,
			hasFlash: false,
			suggestedProfile: 'minimal'
		};
		var androidVersion;
		var compat;
		var engineVersion;
		var caps = detectCapabilities();

		info.capabilities = caps;

		compat = LegacyUtils.getIECompatibilityInfo
			? LegacyUtils.getIECompatibilityInfo(ua)
			: { uaVersion: parseMsieVersion(ua), documentMode: null, engineVersion: parseMsieVersion(ua), isMismatch: false };

		engineVersion = compat.engineVersion;

		if (compat.uaVersion !== null) {
			info.ieBrowserVersion = compat.uaVersion;
		}
		if (compat.documentMode !== null) {
			info.documentMode = compat.documentMode;
		}
		if (engineVersion !== null) {
			info.ieVersion = engineVersion;
		}
		if (compat.isMismatch) {
			info.ieMismatch = true;
		}

		if (engineVersion !== null && engineVersion <= 8) {
			info.platform = 'ie';
			info.os = 'windows';
			info.isLegacyIE = true;
			info.suggestedProfile = 'ie8';
			info.hasFlash = LegacyUtils.hasFlashPlugin();
			return info;
		}

		if (/Maple|SmartHub|SMART-TV|SmartTV|Orsay/i.test(ua) && !/Tizen/i.test(ua)) {
			info.platform = 'samsung-tv';
			info.device = 'orsay';
			info.os = 'orsay';
			info.isTV = true;
			info.suggestedProfile = 'samsung-orsay';
			return info;
		}

		if (/Tizen/i.test(ua) || (/SMART-TV/i.test(ua) && /TV/i.test(ua) && /AppleWebKit/i.test(ua))) {
			info.platform = 'samsung-tv';
			info.device = 'tizen';
			info.os = 'tizen';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tizen';
			return info;
		}

		androidVersion = parseAndroidVersion(ua);
		if (androidVersion !== null) {
			info.platform = 'android';
			info.os = 'android';
			info.osVersion = androidVersion;
			info.isMobile = true;
			if (androidVersion < 6) {
				info.suggestedProfile = 'android-legacy';
			} else {
				info.suggestedProfile = 'minimal';
			}
			return info;
		}

		if (/iPhone|iPad|iPod/i.test(ua)) {
			info.platform = 'ios';
			info.os = 'ios';
			info.isMobile = true;
			info.suggestedProfile = 'minimal';
			return info;
		}

		if (/SMART-TV|SmartTV|NetCast|WebOS|webOS|HbbTV|Opera TV/i.test(ua)) {
			info.platform = 'tv';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tv';
			return info;
		}

		if (caps.tvLike && !caps.touch) {
			info.platform = 'tv';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tv';
			return info;
		}

		if (caps.lowMemory && caps.touch) {
			info.suggestedProfile = 'android-legacy';
		}

		info.suggestedProfile = 'minimal';
		return info;
	}

	function resolveProfile(profileName, userAgent) {
		var name = (profileName || 'minimal').toString();
		var detected;

		if (name !== 'auto') {
			return name;
		}

		detected = detectPlatform(userAgent);
		return detected.suggestedProfile || 'minimal';
	}

	/**
	 * Texto legible para UI / depuracion (compatible IE8).
	 */
	function formatLabel(info, appliedProfile) {
		var parts = [];
		var labelInfo = info || detectPlatform();

		if (labelInfo.ieMismatch && labelInfo.ieBrowserVersion !== null && labelInfo.ieBrowserVersion !== undefined &&
				labelInfo.documentMode !== null && labelInfo.documentMode !== undefined) {
			parts.push('UA IE' + labelInfo.ieBrowserVersion + ' / motor IE' + labelInfo.documentMode);
		} else if (labelInfo.ieVersion !== null && labelInfo.ieVersion !== undefined) {
			parts.push('IE ' + labelInfo.ieVersion);
		} else if (labelInfo.isLegacyIE) {
			parts.push('IE legacy');
		}

		if (labelInfo.platform && labelInfo.platform !== 'desktop') {
			parts.push(labelInfo.platform);
		}

		if (labelInfo.device && labelInfo.device !== 'unknown') {
			parts.push(labelInfo.device);
		}

		if (labelInfo.os && labelInfo.os !== 'unknown' && labelInfo.os !== labelInfo.platform) {
			parts.push(labelInfo.os);
		}

		if (labelInfo.osVersion !== null && labelInfo.osVersion !== undefined) {
			parts.push('v' + labelInfo.osVersion);
		}

		if (labelInfo.isTV) {
			parts.push('TV');
		} else if (labelInfo.isMobile) {
			parts.push('movil');
		}

		if (labelInfo.documentMode !== null && labelInfo.documentMode !== undefined && labelInfo.documentMode < 8) {
			parts.push('modo doc bajo');
		}

		if (labelInfo.hasFlash) {
			parts.push('Flash');
		}

		parts.push('sugerido:' + (labelInfo.suggestedProfile || 'minimal'));

		if (appliedProfile && appliedProfile !== labelInfo.suggestedProfile) {
			parts.push('aplicado:' + appliedProfile);
		}

		return parts.join(' · ');
	}

	window.LegacyPlatform = {
		detect: detectPlatform,
		detectCapabilities: detectCapabilities,
		resolveProfile: resolveProfile,
		formatLabel: formatLabel,
		profiles: PROFILE_ORDER
	};
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - configuración por defecto */
(function(window, LegacyUtils, LegacyPlatform) {
	'use strict';

	var BASE_CONFIG = {
		profile: 'minimal',
		preload: 'none',
		controls: true,
		autoplay: false,
		volume: 1,
		muted: false,
		width: 640,
		height: 360,
		techOrder: ['native', 'hls', 'youtube', 'vimeo', 'dailymotion'],
		features: {
			hls: true,
			vimeo: true,
			dailymotion: true,
			codecCheck: true,
			swf: false,
			flash: false,
			orsay: false,
			cast: false,
			pip: true
		},
		kiosk: {
			enabled: false,
			loop: true,
			hideCursor: true
		},
		flash: {
			swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf',
			wmode: 'opaque',
			allowScriptAccess: 'always'
		},
		hls: {
			scriptUrl: 'https://cdn.jsdelivr.net/npm/hls.js@1.5.7/dist/hls.min.js',
			maxBufferLength: 30
		},
		youtube: {
			privacyEnhanced: false,
			firefoxNativeControls: true
		},
		dailymotion: {
			apiScript: 'https://api.dmcdn.net/all.js'
		},
		playlist: {
			autoAdvance: true,
			loop: false,
			playOnAdvance: true
		},
		subtitles: {
			enabled: true,
			tracks: []
		},
		memory: {
			preload: 'none',
			lazyLoadPolyfills: true,
			lazyLoadExternalApis: true,
			splitTechBundles: false,
			techScripts: {
				hls: 'dist/techs/hls.js',
				youtube: 'dist/techs/youtube.js',
				vimeo: 'dist/techs/vimeo.js',
				dailymotion: 'dist/techs/dailymotion.js',
				flash: 'dist/techs/flash.js'
			},
			maxBufferLength: 30
		},
		offline: {
			enabled: false,
			swUrl: '/site/sw.js',
			scope: '/site/'
		},
		debug: {
			enabled: false,
			panel: true,
			level: 'info'
		},
		ui: {
			theme: 'default',
			lang: 'es',
			customControls: true,
			keyboard: true,
			showFullscreen: true,
			showVolume: true,
			showProgress: true,
			showPlaylist: true,
			showSubtitles: true,
			settingsPanel: true,
			logo: null,
			largeControls: false,
			touchFriendly: false,
			audioOnly: false,
			showPiP: true,
			showCast: false,
			ariaLive: true,
			tvNavigation: false
		}
	};

	var PROFILES = {
		minimal: {
			preload: 'none',
			features: {
				hls: false,
				vimeo: true,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				splitTechBundles: true
			},
			ui: {
				theme: 'minimal',
				customControls: true,
				largeControls: false,
				showFullscreen: false,
				touchFriendly: false
			}
		},
		'android-legacy': {
			preload: 'none',
			techOrder: ['native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				maxBufferLength: 20
			},
			ui: {
				theme: 'minimal',
				customControls: true,
				keyboard: false,
				largeControls: false,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				touchFriendly: true
			}
		},
		ie8: {
			preload: 'metadata',
			techOrder: ['native', 'youtube', 'flash'],
			features: {
				hls: false,
				vimeo: false,
				dailymotion: false,
				codecCheck: false,
				swf: false,
				flash: false
			},
			flash: {
				swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				splitTechBundles: false,
				maxBufferLength: 15
			},
			ui: {
				theme: 'default',
				customControls: true,
				showFullscreen: false,
				largeControls: true,
				legacyNotice: true,
				settingsPanel: false
			}
		},
		'samsung-orsay': {
			preload: 'metadata',
			width: 1280,
			height: 720,
			autoplay: true,
			techOrder: ['orsay', 'native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				dailymotion: false,
				codecCheck: false,
				swf: false,
				flash: false,
				orsay: true
			},
			orsay: {
				httpBase: 'http://10.0.2.2:3080/'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				lazyLoadExternalApis: true,
				splitTechBundles: false,
				maxBufferLength: 15,
				polyfillTier: 'orsay'
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: false,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false,
				showSubtitles: false,
				settingsPanel: false,
				tvNavigation: true
			}
		},
		'samsung-tizen': {
			preload: 'metadata',
			techOrder: ['native', 'hls', 'youtube'],
			features: {
				hls: true,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 25
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false,
				tvNavigation: true
			}
		},
		'samsung-tv': {
			preload: 'metadata',
			techOrder: ['native', 'hls', 'youtube', 'vimeo'],
			features: {
				hls: true,
				vimeo: true,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 30
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				tvNavigation: true
			}
		},
		'ultra-minimal': {
			preload: 'none',
			techOrder: ['native'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: false,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				lazyLoadExternalApis: true,
				maxBufferLength: 15
			},
			ui: {
				theme: 'minimal',
				customControls: false,
				keyboard: false,
				showFullscreen: false,
				showVolume: false,
				showProgress: false,
				showPlaylist: false,
				showSubtitles: false,
				settingsPanel: false,
				largeControls: false,
				touchFriendly: false
			}
		}
	};

	function applyLegacyIEProfileTuning(config) {
		var ieVersion;
		var swfOn;

		if (!config || config.profile !== 'ie8') {
			return;
		}

		ieVersion = LegacyUtils.getIEVersion();
		swfOn = LegacyUtils.isSwfEnabled(config);

		if (ieVersion === null || ieVersion > 8) {
			config.techOrder = ['native', 'youtube', 'flash'];
			return;
		}

		if (swfOn) {
			config.techOrder = ['youtube', 'flash', 'native'];
			config.features = LegacyUtils.extend({}, config.features);
			config.features.flash = true;
			config.features.swf = true;
		} else {
			config.techOrder = ['native', 'youtube'];
		}
	}

	window.LegacyConfig = {
		/**
		 * Convierte un JSON externo en opciones de bootstrap.
		 */
		parseExternal: function(json) {
			var data = json || {};
			var config = data.config ? LegacyUtils.extend({}, data.config) : {};
			var keys = ['profile', 'preload', 'controls', 'autoplay', 'volume', 'muted', 'width', 'height', 'techOrder', 'features', 'flash', 'hls', 'youtube', 'dailymotion', 'playlist', 'subtitles', 'memory', 'offline', 'debug', 'kiosk', 'ui'];
			var i;
			var key;

			if (!data.config) {
				for (i = 0; i < keys.length; i++) {
					key = keys[i];
					if (data.hasOwnProperty(key)) {
						config[key] = data[key];
					}
				}
			}

			return {
				config: config,
				src: data.src,
				playlist: data.playlist,
				textTracks: data.textTracks || (config.subtitles && config.subtitles.tracks) || []
			};
		},

		loadJson: function(url, callback) {
			LegacyUtils.loadJson(url, callback);
		},

		resolve: function(userConfig) {
			var config = LegacyUtils.extend({}, BASE_CONFIG);
			var profileName = (userConfig && userConfig.profile) || config.profile;
			var resolvedProfile;
			var profileConfig;

			resolvedProfile = LegacyPlatform && LegacyPlatform.resolveProfile
				? LegacyPlatform.resolveProfile(profileName)
				: profileName;

			profileConfig = PROFILES[resolvedProfile] || PROFILES.minimal;

			config = LegacyUtils.extend(config, profileConfig);
			config = LegacyUtils.extend(config, userConfig || {});
			config.profile = resolvedProfile;

			applyLegacyIEProfileTuning(config);

			return config;
		},
		profiles: PROFILES
	};
}(window, window.LegacyUtils, window.LegacyPlatform));

/*! @preserve Legacy Player - carga de polyfills por tier (IE8 / Orsay / IE9) */
(function(window, LegacyUtils) {
	'use strict';

	var VENDOR = null;

	function getVendorBase() {
		if (VENDOR) {
			return VENDOR;
		}
		if (LegacyUtils.getPolyfillVendorBase) {
			VENDOR = LegacyUtils.getPolyfillVendorBase();
		} else {
			VENDOR = 'src/polyfills/vendor/';
		}
		return VENDOR;
	}

	function vendorPath(file) {
		return getVendorBase() + file;
	}

	var TIER_FILES = {
		ie8: [
			'console-noop.js',
			'html5shiv-printshiv.min.js',
			'es5-shim.min.js',
			'es5-sham.min.js',
			'json3.min.js'
		],
		orsay: [
			'console-noop.js',
			'html5shiv-printshiv.min.js',
			'es5-shim.min.js',
			'es5-sham.min.js',
			'json3.min.js'
		],
		ie9: ['console-noop.js'],
		ie11: []
	};

	function getSwfobjectScript() {
		return vendorPath('swfobject.min.js');
	}

	function getYoutubeCompatScripts() {
		return [
			getSwfobjectScript(),
			vendorPath('html5-youtube.js'),
			vendorPath('html5-youtube.compat.js')
		];
	}

	function resolveTierFiles(files) {
		var out = [];
		var i;
		for (i = 0; i < files.length; i++) {
			out.push(vendorPath(files[i]));
		}
		return out;
	}

	var LegacyPolyfills = {};

	/**
	 * Resuelve el tier de polyfills según perfil y navegador.
	 * @returns {string|null} ie8 | orsay | ie9 | ie11 | null
	 */
	LegacyPolyfills.resolveTier = function(config) {
		var memory = (config && config.memory) || {};
		var profile = config && config.profile;
		var ieVersion;

		if (memory.polyfillTier) {
			return memory.polyfillTier;
		}

		if (profile === 'samsung-orsay') {
			return 'orsay';
		}

		if (LegacyUtils.isIE8OrBelow()) {
			return 'ie8';
		}

		ieVersion = LegacyUtils.getIEVersion();
		if (ieVersion === 9 || ieVersion === 10) {
			return 'ie9';
		}
		if (ieVersion === 11) {
			return 'ie11';
		}

		return null;
	};

	LegacyPolyfills.getTierScripts = function(tier) {
		if (!tier || !TIER_FILES[tier]) {
			return [];
		}
		return resolveTierFiles(TIER_FILES[tier]);
	};

	LegacyPolyfills.needsCompatYoutube = function(config) {
		return LegacyUtils.shouldUseYoutubeCompat(config);
	};

	LegacyPolyfills.needsFlashSupport = function(config) {
		return LegacyUtils.isSwfEnabled(config) && LegacyUtils.isIE8OrBelow();
	};

	LegacyPolyfills.loadIfNeeded = function(config, callback) {
		var scripts = [];
		var tier = LegacyPolyfills.resolveTier(config);
		var tierScripts = LegacyPolyfills.getTierScripts(tier);
		var i;

		for (i = 0; i < tierScripts.length; i++) {
			scripts.push(tierScripts[i]);
		}

		if (LegacyPolyfills.needsCompatYoutube(config)) {
			scripts = scripts.concat(getYoutubeCompatScripts());
		} else if (LegacyPolyfills.needsFlashSupport(config)) {
			scripts.push(getSwfobjectScript());
		}

		if (!scripts.length) {
			if (window.LegacyDebug) {
				window.LegacyDebug.log('polyfills: ninguno requerido', tier);
			}
			if (callback) {
				callback(null);
			}
			return;
		}

		if (window.LegacyDebug) {
			window.LegacyDebug.log('polyfills: cargando', tier, scripts.length + ' scripts');
		}

		LegacyUtils.loadScriptsSequential(scripts, function(err) {
			if (window.LegacyDebug) {
				if (err) {
					window.LegacyDebug.error('polyfills fallo', err.message || err);
				} else {
					window.LegacyDebug.log('polyfills secuencia OK');
				}
			}
			if (callback) {
				callback(err);
			}
		});
	};

	window.LegacyPolyfills = LegacyPolyfills;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech nativa HTML5 */
(function(window, LegacyUtils) {
	'use strict';

	function NativeTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.video = null;
		this._listeners = [];
		this._trackElements = [];
		this._textTracks = [];
		this._activeTextTrack = -1;
	}

	NativeTech.isSupported = function() {
		return !!document.createElement('video').canPlayType;
	};

	NativeTech.prototype._useNativeControls = function() {
		return this.config.controls !== false &&
			(!this.config.ui || this.config.ui.customControls === false);
	};

	NativeTech.prototype.init = function(callback) {
		var self = this;

		this.video = LegacyUtils.createElement('video', 'lp-native-video');
		this.video.setAttribute('preload', this.config.preload || 'none');
		this.video.setAttribute('width', this.config.width || 640);
		this.video.setAttribute('height', this.config.height || 360);

		if (this.config.autoplay) {
			this.video.setAttribute('autoplay', 'autoplay');
		}
		if (this.config.muted) {
			this.video.setAttribute('muted', 'muted');
		}

		if (this._useNativeControls()) {
			this.video.setAttribute('controls', 'controls');
		}

		this._bindVideoEvents();
		this.elContainer.appendChild(this.video);

		if (this.options.src) {
			this.setSrc(this.options.src);
		}

		if (this.options.textTracks && this.options.textTracks.length) {
			this.setTextTracks(this.options.textTracks);
		} else if (this.config.subtitles && this.config.subtitles.tracks && this.config.subtitles.tracks.length) {
			this.setTextTracks(this.config.subtitles.tracks);
		}

		if (callback) {
			callback(null, self);
		}
	};

	NativeTech.prototype._bindVideoEvents = function() {
		var self = this;
		var events = ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'volumechange', 'error', 'canplay'];
		var i;
		var type;
		var listener;

		for (i = 0; i < events.length; i++) {
			type = events[i];
			listener = function(eventType) {
				return function(event) {
					self._emit(eventType, event);
				};
			}(type);
			self._listeners.push({ type: type, listener: listener });
			LegacyUtils.addEvent(self.video, type, listener);
		}

		LegacyUtils.addEvent(this.video, 'canplay', function() {
			self._emit('ready', {});
		});
	};

	NativeTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	NativeTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	NativeTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	NativeTech.prototype.play = function() {
		if (this.video && this.video.play) {
			this.video.play();
		}
	};

	NativeTech.prototype.pause = function() {
		if (this.video) {
			this.video.pause();
		}
	};

	NativeTech.prototype._removeTextTrackElements = function() {
		var i;
		var trackEl;

		if (!this.video) {
			this._trackElements = [];
			return;
		}

		for (i = 0; i < this._trackElements.length; i++) {
			trackEl = this._trackElements[i];
			if (trackEl.parentNode) {
				trackEl.parentNode.removeChild(trackEl);
			}
		}
		this._trackElements = [];
	};

	NativeTech.prototype.setTextTracks = function(tracks) {
		var self = this;
		var i;
		var meta;
		var trackEl;

		this._textTracks = LegacyUtils.normalizeTextTracks(tracks);
		this._removeTextTrackElements();

		if (!this.video || !this._textTracks.length) {
			this._activeTextTrack = -1;
			return this;
		}

		for (i = 0; i < this._textTracks.length; i++) {
			meta = this._textTracks[i];
			trackEl = document.createElement('track');
			trackEl.setAttribute('kind', meta.kind);
			trackEl.setAttribute('src', meta.src);
			trackEl.setAttribute('srclang', meta.srclang);
			trackEl.setAttribute('label', meta.label);
			if (meta['default']) {
				trackEl.setAttribute('default', 'default');
			}
			this.video.appendChild(trackEl);
			this._trackElements.push(trackEl);
		}

		this._activeTextTrack = LegacyUtils.defaultTextTrackIndex(this._textTracks);
		window.setTimeout(function() {
			self._applyActiveTextTrack();
		}, 0);

		return this;
	};

	NativeTech.prototype._applyActiveTextTrack = function() {
		var i;
		var textTrack;

		if (!this.video || !this.video.textTracks) {
			return;
		}

		for (i = 0; i < this.video.textTracks.length; i++) {
			textTrack = this.video.textTracks[i];
			if (this._activeTextTrack === i) {
				textTrack.mode = 'showing';
			} else {
				textTrack.mode = 'hidden';
			}
		}
	};

	NativeTech.prototype.getTextTracks = function() {
		return this._textTracks.slice();
	};

	NativeTech.prototype.getActiveTextTrack = function() {
		return this._activeTextTrack;
	};

	NativeTech.prototype.setActiveTextTrack = function(index) {
		this._activeTextTrack = typeof index === 'number' ? index : -1;
		this._applyActiveTextTrack();
		this._emit('texttrackchange', { index: this._activeTextTrack });
		return this;
	};

	NativeTech.prototype.setSrc = function(src) {
		if (!this.video) {
			return;
		}

		if (this.config.features && this.config.features.codecCheck !== false) {
			if (!LegacyUtils.canPlaySrc(src)) {
				this._emit('formatunsupported', {
					src: src,
					mime: LegacyUtils.getMimeTypeForSrc(src)
				});
			}
		}

		this.video.src = src;
		this.video.load();
		this._emit('src', { src: src });
	};

	NativeTech.prototype.getSrc = function() {
		return this.video ? this.video.currentSrc || this.video.src : '';
	};

	NativeTech.prototype.getCurrentTime = function() {
		return this.video ? this.video.currentTime || 0 : 0;
	};

	NativeTech.prototype.setCurrentTime = function(time) {
		if (this.video) {
			this.video.currentTime = time;
		}
	};

	NativeTech.prototype.getDuration = function() {
		return this.video ? this.video.duration || 0 : 0;
	};

	NativeTech.prototype.getVolume = function() {
		return this.video ? this.video.volume : 1;
	};

	NativeTech.prototype.setVolume = function(value) {
		if (this.video) {
			this.video.volume = value;
		}
	};

	NativeTech.prototype.isMuted = function() {
		return this.video ? !!this.video.muted : false;
	};

	NativeTech.prototype.setMuted = function(muted) {
		if (this.video) {
			this.video.muted = muted;
		}
	};

	NativeTech.prototype.isPaused = function() {
		return this.video ? !!this.video.paused : true;
	};

	NativeTech.prototype.getQualities = function() {
		return [{ id: 'auto', label: 'Auto' }];
	};

	NativeTech.prototype.destroy = function() {
		var i;
		var item;

		this._removeTextTrackElements();
		this._textTracks = [];
		this._activeTextTrack = -1;

		if (this.video) {
			for (i = 0; i < this._listeners.length; i++) {
				item = this._listeners[i];
				LegacyUtils.removeEvent(this.video, item.type, item.listener);
			}
			this.video.pause();
			if (this.video.parentNode) {
				this.video.parentNode.removeChild(this.video);
			}
			this.video = null;
		}
	};

	window.LegacyNativeTech = NativeTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech plugin Samsung Orsay (SEF / INFOLINK-PLAYER) */
(function(window, LegacyUtils) {
	'use strict';

	var EVENT_STREAM_INFO_READY = 9;
	var EVENT_RENDERING_START = 7;
	var EVENT_RENDERING_COMPLETE = 8;
	var EVENT_CURRENT_TIME = 13;
	var EVENT_BUFFERING_COMPLETE = 12;
	var EVENT_STREAM_NOT_FOUND = 3;
	var EVENT_CONNECTION_FAILED = 1;
	var EVENT_RENDER_ERROR = 6;

	function OrsayTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.hostEl = null;
		this.plugin = null;
		this._mode = '';
		this._src = '';
		this._playing = false;
		this._started = false;
		this._currentTime = 0;
		this._duration = 0;
		this._volume = 1;
	}

	function debugLog(a, b, c, d) {
		if (!window.LegacyDebug || !LegacyDebug.log) {
			return;
		}
		if (typeof d !== 'undefined') {
			LegacyDebug.log(a, b, c, d);
		} else if (typeof c !== 'undefined') {
			LegacyDebug.log(a, b, c);
		} else if (typeof b !== 'undefined') {
			LegacyDebug.log(a, b);
		} else {
			LegacyDebug.log(a);
		}
	}

	function hasCallable(obj, name) {
		var typeName;

		if (!obj) {
			return false;
		}
		try {
			typeName = typeof obj[name];
		} catch (err) {
			return false;
		}
		return typeName === 'function' || typeName === 'object' || typeName === 'unknown';
	}

	OrsayTech.isSupported = function() {
		var ua = (window.navigator && navigator.userAgent) ? navigator.userAgent : '';

		if (/Maple|SmartHub|SMART-TV|Samsung/i.test(ua)) {
			return true;
		}
		if (window.Common && Common.API && Common.API.Widget) {
			return true;
		}
		return false;
	};

	OrsayTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	OrsayTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	OrsayTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	OrsayTech.prototype._displaySize = function() {
		var width = parseInt(this.config.width, 10) || 1280;
		var height = parseInt(this.config.height, 10) || 720;
		var controls = 120;

		if (height > controls + 80) {
			height = height - controls;
		}
		return { width: width, height: height };
	};

	OrsayTech.prototype._httpBase = function() {
		var orsay = this.config.orsay || {};
		var base = orsay.httpBase || 'http://10.0.2.2:3080/';
		if (base.charAt(base.length - 1) !== '/') {
			base = base + '/';
		}
		return base;
	};

	OrsayTech.prototype._urlCandidates = function(src) {
		var list = [];
		var abs = this._absoluteUrl(src);
		var relative = String(src || '').replace(/^\.\//, '');
		var path;

		if (/^https?:/i.test(src)) {
			list.push(src);
			if (window.LegacyOrsayLanSrc && src.indexOf('10.0.2.2') !== -1) {
				list.push(window.LegacyOrsayLanSrc);
			}
			return list;
		}

		list.push(this._httpBase() + relative.replace(/^\//, ''));

		if (/^file:/i.test(abs)) {
			path = abs.replace(/^file:\/\//, '');
			list.push(path);
			list.push(abs);
		} else if (abs) {
			list.push(abs);
		}

		return list;
	};

	OrsayTech.prototype._absoluteUrl = function(src) {
		var base;
		var href;

		if (!src) {
			return '';
		}
		if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(src)) {
			return src;
		}
		href = window.location && window.location.href ? window.location.href : '';
		base = href.replace(/[#?].*$/, '').replace(/[^\/]+$/, '');
		return base + String(src).replace(/^\.\//, '');
	};

	OrsayTech.prototype._call = function(method, a, b, c, d) {
		var plugin = this.plugin;
		var argc = arguments.length;

		if (!plugin) {
			return;
		}
		try {
			if (this._mode === 'sef' && hasCallable(plugin, 'Execute')) {
				if (argc >= 5) {
					return plugin.Execute(method, a, b, c, d);
				}
				if (argc >= 4) {
					return plugin.Execute(method, a, b, c);
				}
				if (argc >= 3) {
					return plugin.Execute(method, a, b);
				}
				if (argc >= 2) {
					return plugin.Execute(method, a);
				}
				return plugin.Execute(method);
			}
			if (hasCallable(plugin, method)) {
				if (argc >= 5) {
					return plugin[method](a, b, c, d);
				}
				if (argc >= 4) {
					return plugin[method](a, b, c);
				}
				if (argc >= 3) {
					return plugin[method](a, b);
				}
				if (argc >= 2) {
					return plugin[method](a);
				}
				return plugin[method]();
			}
		} catch (err) {
			debugLog('orsay plugin', method, err.message || err);
		}
	};

	OrsayTech.prototype._onPluginEvent = function(eventType, param1, param2) {
		var type = parseInt(eventType, 10);
		var playRet;

		debugLog('orsay event', type, param1, param2);

		if (String(param1) === 'E0003' || type === -50000) {
			debugLog('orsay EMP error E0003 (stream/codec/EMP)');
			this._playing = false;
			this._emit('error', { message: 'Orsay E0003 src=' + this._src });
			return;
		}

		if (type === EVENT_STREAM_INFO_READY) {
			this._applyDisplayArea();
			if (!this._started) {
				playRet = this._call('StartPlayback', 0);
				debugLog('orsay StartPlayback ret', playRet);
				this._started = true;
			}
			this._emit('ready', {});
			this._emit('canplay', {});
		} else if (type === EVENT_RENDERING_START || type === EVENT_BUFFERING_COMPLETE) {
			this._started = true;
			this._playing = true;
			this._emit('play', {});
			this._emit('canplay', {});
		} else if (type === EVENT_CURRENT_TIME) {
			this._currentTime = parseInt(param1, 10) / 1000;
			if (isNaN(this._currentTime)) {
				this._currentTime = 0;
			}
			this._emit('timeupdate', {});
		} else if (type === EVENT_RENDERING_COMPLETE) {
			this._playing = false;
			this._emit('ended', {});
		} else if (type === EVENT_STREAM_NOT_FOUND || type === EVENT_CONNECTION_FAILED || type === EVENT_RENDER_ERROR) {
			this._playing = false;
			this._emit('error', { message: 'Plugin Orsay error ' + type + ' src=' + this._src });
		}
	};

	OrsayTech.prototype._bindNamedCallback = function(propName, eventType) {
		var globalName = 'LegacyOrsay_' + propName;

		window[globalName] = function(param1, param2) {
			if (window._legacyOrsayTechInstance) {
				window._legacyOrsayTechInstance._onPluginEvent(eventType, param1, param2);
			}
		};

		if (!this.plugin) {
			return;
		}
		try {
			this.plugin[propName] = globalName;
		} catch (ignore) {}
	};

	OrsayTech.prototype._bindPluginEvents = function() {
		window._legacyOrsayTechInstance = this;
		window.LegacyOrsayPluginEvent = function(eventType, param1, param2) {
			if (window._legacyOrsayTechInstance) {
				window._legacyOrsayTechInstance._onPluginEvent(eventType, param1, param2);
			}
		};

		if (!this.plugin) {
			return;
		}

		try {
			this.plugin.OnEvent = 'LegacyOrsayPluginEvent';
		} catch (asString) {
			this.plugin.OnEvent = window.LegacyOrsayPluginEvent;
		}

		this._bindNamedCallback('OnStreamInfoReady', EVENT_STREAM_INFO_READY);
		this._bindNamedCallback('OnBufferingComplete', EVENT_BUFFERING_COMPLETE);
		this._bindNamedCallback('OnRenderingStart', EVENT_RENDERING_START);
		this._bindNamedCallback('OnRenderingComplete', EVENT_RENDERING_COMPLETE);
		this._bindNamedCallback('OnCurrentPlayTime', EVENT_CURRENT_TIME);
		this._bindNamedCallback('OnConnectionFailed', EVENT_CONNECTION_FAILED);
		this._bindNamedCallback('OnStreamNotFound', EVENT_STREAM_NOT_FOUND);
		this._bindNamedCallback('OnRenderError', EVENT_RENDER_ERROR);
		this._bindNamedCallback('OnNetworkDisconnected', 4);
	};

	OrsayTech.prototype._embedObject = function(classId, objectId) {
		var html;

		html = '<object id="' + objectId + '" classid="' + classId + '" border="0"' +
			' style="position:absolute;left:0px;top:0px;width:0px;height:0px;"></object>';
		this.hostEl.innerHTML = html;
		return document.getElementById(objectId);
	};

	OrsayTech.prototype._attachPlugin = function() {
		var sef;
		var player;
		var versions = ['1.113', '1.010', '1.000'];
		var i;

		sef = this._embedObject('clsid:SAMSUNG-INFOLINK-SEF', 'lp-orsay-sef');
		if (sef && hasCallable(sef, 'Open')) {
			for (i = 0; i < versions.length; i++) {
				try {
					this.plugin = sef;
					this._mode = 'sef';
					this._bindPluginEvents();
					sef.Open('Player', versions[i], 'Player');
					debugLog('orsay plugin SEF', versions[i]);
					return true;
				} catch (openErr) {
					debugLog('orsay SEF Open', versions[i], openErr.message || openErr);
					this.plugin = null;
					this._mode = '';
				}
			}
		}

		player = this._embedObject('clsid:SAMSUNG-INFOLINK-PLAYER', 'lp-orsay-player');
		if (player && (hasCallable(player, 'InitPlayer') || hasCallable(player, 'StartPlayback'))) {
			this.plugin = player;
			this._mode = 'player';
			this._bindPluginEvents();
			debugLog('orsay plugin PLAYER');
			return true;
		}

		debugLog('orsay plugin objetos', sef ? 'sef-dom' : 'sef-null', player ? 'player-dom' : 'player-null');
		this.plugin = null;
		this._mode = '';
		return false;
	};

	OrsayTech.prototype.init = function(callback) {
		var self = this;

		this.hostEl = LegacyUtils.createElement('div', 'lp-orsay-host');
		this.hostEl.style.position = 'relative';
		this.hostEl.style.width = (this._displaySize().width) + 'px';
		this.hostEl.style.height = (this._displaySize().height) + 'px';
		this.hostEl.style.backgroundColor = 'transparent';
		this.elContainer.appendChild(this.hostEl);

		if (!this._attachPlugin()) {
			debugLog('orsay plugin no disponible');
			if (callback) {
				callback(new Error(this._pluginMissingMessage()));
			}
			return;
		}

		this._bindPluginEvents();

		if (this.options.src) {
			this.setSrc(this.options.src);
		}

		if (callback) {
			callback(null, self);
		}
	};

	OrsayTech.prototype._pluginMissingMessage = function() {
		var I18n = window.LegacyI18n;
		var lang = (this.config.ui && this.config.ui.lang) || 'es';
		if (I18n && typeof I18n.t === 'function') {
			return I18n.t('orsayPluginMissing', lang);
		}
		return 'Plugin Samsung Player/SEF no disponible. En Maple/Orsay no hay video HTML5; use el widget en una TV Orsay o un perfil desktop (native).';
	};

	OrsayTech.prototype._applyDisplayArea = function() {
		var size = this._displaySize();
		this._call('SetDisplayArea', 0, 0, size.width, size.height);
	};

	OrsayTech.prototype.setSrc = function(src) {
		var urls = this._urlCandidates(src);
		var i;
		var url;
		var ret;
		var xhr;

		this._started = false;
		this._playing = false;
		this._currentTime = 0;

		for (i = 0; i < urls.length; i++) {
			url = urls[i];
			this._src = url;
			this._call('Stop');
			debugLog('orsay InitPlayer', url);
			ret = this._call('InitPlayer', url);
			debugLog('orsay InitPlayer ret', ret);
			if (ret !== -1) {
				break;
			}
		}

		try {
			if (window.XMLHttpRequest && /^https?:/i.test(this._src)) {
				xhr = new XMLHttpRequest();
				xhr.onreadystatechange = function() {
					if (xhr.readyState === 4) {
						debugLog('orsay http probe (Maple XHR only)', xhr.status, (xhr.responseText && xhr.responseText.length) || 0);
					}
				};
				xhr.ontimeout = function() {
					debugLog('orsay http probe (Maple XHR only) timeout');
				};
				xhr.onerror = function() {
					debugLog('orsay http probe (Maple XHR only) error');
				};
				try {
					xhr.timeout = 5000;
				} catch (ignoreTimeout) {}
				xhr.open('HEAD', this._src, true);
				xhr.send();
			}
		} catch (probeErr) {
			debugLog('orsay http probe fail', probeErr.message || probeErr);
		}

		this._applyDisplayArea();
		/* StartPlayback + emit play: OnStreamInfoReady / OnRenderingStart (eventos 9 / 7). */
		debugLog('orsay waiting stream events after InitPlayer');

		this._emit('src', { src: this._src });
	};

	OrsayTech.prototype.getSrc = function() {
		return this._src;
	};

	OrsayTech.prototype.play = function() {
		if (this._started) {
			this._call('Resume');
		} else {
			this._call('StartPlayback');
			this._started = true;
		}
		this._playing = true;
		this._emit('play', {});
	};

	OrsayTech.prototype.pause = function() {
		this._call('Pause');
		this._playing = false;
		this._emit('pause', {});
	};

	OrsayTech.prototype.getCurrentTime = function() {
		return this._currentTime || 0;
	};

	OrsayTech.prototype.setCurrentTime = function(time) {
		var diff = (time || 0) - this._currentTime;
		if (diff > 1) {
			this._call('JumpForward', Math.floor(diff));
		} else if (diff < -1) {
			this._call('JumpBackward', Math.floor(-diff));
		}
	};

	OrsayTech.prototype.getDuration = function() {
		var value;
		try {
			value = parseInt(this._call('GetDuration'), 10);
			if (!isNaN(value) && value > 0) {
				this._duration = value > 10000 ? value / 1000 : value;
			}
		} catch (ignore) {}
		return this._duration || 0;
	};

	OrsayTech.prototype.getVolume = function() {
		return this._volume;
	};

	OrsayTech.prototype.setVolume = function(value) {
		this._volume = value;
		this._call('SetVolume', Math.round((value || 0) * 100));
		this._emit('volumechange', {});
	};

	OrsayTech.prototype.isMuted = function() {
		return this._volume === 0;
	};

	OrsayTech.prototype.setMuted = function(muted) {
		this.setVolume(muted ? 0 : (this._volume || 1));
	};

	OrsayTech.prototype.isPaused = function() {
		return !this._playing;
	};

	OrsayTech.prototype.getQualities = function() {
		return [{ id: 'auto', label: 'Auto' }];
	};

	OrsayTech.prototype.setTextTracks = function() {
		return this;
	};

	OrsayTech.prototype.getTextTracks = function() {
		return [];
	};

	OrsayTech.prototype.getActiveTextTrack = function() {
		return -1;
	};

	OrsayTech.prototype.setActiveTextTrack = function() {
		return this;
	};

	OrsayTech.prototype.destroy = function() {
		try {
			this._call('Stop');
			if (this._mode === 'sef' && this.plugin && hasCallable(this.plugin, 'Close')) {
				this.plugin.Close();
			}
		} catch (ignore) {}
		if (window._legacyOrsayTechInstance === this) {
			window._legacyOrsayTechInstance = null;
		}
		this.plugin = null;
		if (this.hostEl && this.hostEl.parentNode) {
			this.hostEl.parentNode.removeChild(this.hostEl);
		}
		this.hostEl = null;
	};

	window.LegacyOrsayTech = OrsayTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech HLS (lazy-load hls.js) */
(function(window, LegacyUtils) {
	'use strict';

	function HlsTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.video = null;
		this.hls = null;
		this._listeners = [];
		this._src = '';
	}

	HlsTech.isSupported = function() {
		var config = arguments[0];
		if (config && config.features && config.features.hls === false) {
			return false;
		}
		return !!document.createElement('video').canPlayType;
	};

	HlsTech.prototype.init = function(callback) {
		var self = this;
		var src = this.options.src || '';

		this._src = src;
		this.video = LegacyUtils.createElement('video', 'lp-native-video lp-hls-video');
		this.video.setAttribute('preload', this.config.preload || 'none');
		this.video.setAttribute('width', this.config.width || 640);
		this.video.setAttribute('height', this.config.height || 360);

		if (this._useNativeControls()) {
			this.video.setAttribute('controls', 'controls');
		}

		this._bindVideoEvents();
		this.elContainer.appendChild(this.video);

		if (this._supportsNativeHls()) {
			this.video.src = src;
			LegacyUtils.addEvent(this.video, 'canplay', function() {
				self._emit('ready', {});
				self._emit('canplay', {});
			});
			if (callback) {
				callback(null, self);
			}
			return;
		}

		LegacyUtils.loadHlsJs(this._getHlsScriptUrl(), function(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			self._initHlsJs(callback);
		});
	};

	HlsTech.prototype._getHlsScriptUrl = function() {
		if (this.config.hls && this.config.hls.scriptUrl) {
			return this.config.hls.scriptUrl;
		}
		return 'https://cdn.jsdelivr.net/npm/hls.js@1.5.7/dist/hls.min.js';
	};

	HlsTech.prototype._supportsNativeHls = function() {
		if (!this.video.canPlayType) {
			return false;
		}
		return this.video.canPlayType('application/vnd.apple.mpegurl') !== '';
	};

	HlsTech.prototype._useNativeControls = function() {
		return this.config.controls !== false &&
			(!this.config.ui || this.config.ui.customControls === false);
	};

	HlsTech.prototype._initHlsJs = function(callback) {
		var self = this;
		var maxBuffer = 30;

		if (this.config.memory && this.config.memory.maxBufferLength) {
			maxBuffer = this.config.memory.maxBufferLength;
		} else if (this.config.hls && this.config.hls.maxBufferLength) {
			maxBuffer = this.config.hls.maxBufferLength;
		}

		if (!window.Hls || !Hls.isSupported()) {
			if (callback) {
				callback(new Error('HLS no soportado en este navegador'));
			}
			return;
		}

		this.hls = new Hls({ maxBufferLength: maxBuffer });
		this.hls.loadSource(this._src);
		this.hls.attachMedia(this.video);
		this.hls.on(Hls.Events.MANIFEST_PARSED, function() {
			self._emit('canplay', {});
			self._emit('ready', {});
			if (callback) {
				callback(null, self);
			}
		});
		this.hls.on(Hls.Events.ERROR, function(event, data) {
			if (data && data.fatal) {
				self._emit('error', data);
			}
		});
	};

	HlsTech.prototype._bindVideoEvents = function() {
		var self = this;
		var events = ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'volumechange', 'error', 'canplay'];
		var i;
		var type;
		var listener;

		for (i = 0; i < events.length; i++) {
			type = events[i];
			listener = (function(eventType) {
				return function(event) {
					self._emit(eventType, event);
				};
			}(type));
			self._listeners.push({ type: type, listener: listener });
			LegacyUtils.addEvent(self.video, type, listener);
		}
	};

	HlsTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	HlsTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	HlsTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	HlsTech.prototype.play = function() {
		if (this.video && this.video.play) {
			this.video.play();
		}
	};

	HlsTech.prototype.pause = function() {
		if (this.video) {
			this.video.pause();
		}
	};

	HlsTech.prototype.setSrc = function(src) {
		this._src = src;

		if (this.hls) {
			this.hls.loadSource(src);
		} else if (this.video) {
			this.video.src = src;
			this.video.load();
		}

		this._emit('src', { src: src });
	};

	HlsTech.prototype.getSrc = function() {
		return this._src || (this.video ? this.video.currentSrc || this.video.src : '');
	};

	HlsTech.prototype.getCurrentTime = function() {
		return this.video ? this.video.currentTime || 0 : 0;
	};

	HlsTech.prototype.setCurrentTime = function(time) {
		if (this.video) {
			this.video.currentTime = time;
		}
	};

	HlsTech.prototype.getDuration = function() {
		return this.video ? this.video.duration || 0 : 0;
	};

	HlsTech.prototype.getVolume = function() {
		return this.video ? this.video.volume : 1;
	};

	HlsTech.prototype.setVolume = function(value) {
		if (this.video) {
			this.video.volume = value;
		}
	};

	HlsTech.prototype.isMuted = function() {
		return this.video ? !!this.video.muted : false;
	};

	HlsTech.prototype.setMuted = function(muted) {
		if (this.video) {
			this.video.muted = muted;
		}
	};

	HlsTech.prototype.isPaused = function() {
		return this.video ? !!this.video.paused : true;
	};

	HlsTech.prototype.destroy = function() {
		var i;
		var item;

		if (this.hls) {
			this.hls.destroy();
			this.hls = null;
		}

		if (this.video) {
			for (i = 0; i < this._listeners.length; i++) {
				item = this._listeners[i];
				LegacyUtils.removeEvent(this.video, item.type, item.listener);
			}
			this.video.pause();
			if (this.video.parentNode) {
				this.video.parentNode.removeChild(this.video);
			}
			this.video = null;
		}
	};

	window.LegacyHlsTech = HlsTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech YouTube (YouTube iframe API) */
(function(window, LegacyUtils) {
	'use strict';

	var YT_STATE = {
		UNSTARTED: -1,
		ENDED: 0,
		PLAYING: 1,
		PAUSED: 2,
		BUFFERING: 3,
		CUED: 5
	};

	function YouTubeTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.playerEl = null;
		this.ytPlayer = null;
		this.eventTarget = document.createElement('span');
		this._isReady = false;
		this._videoId = '';
		this._pendingVideoId = null;
		this._timeUpdateTimer = null;
		this._quality = 'auto';
	}

	var YT_QUALITY_ORDER = ['hd2160', 'hd1440', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];

	YouTubeTech.isSupported = function() {
		return typeof document.createElement !== 'undefined';
	};

	YouTubeTech.prototype._getPlayerVars = function() {
		var useNativeChrome = this.config.controls !== false &&
			(!this.config.ui || this.config.ui.customControls === false);
		var ytConfig = this.config.youtube || {};
		var showIframeControls = useNativeChrome;

		/* Firefox ETP rompe postMessage con controls:0; mostrar controles nativos del iframe */
		if (LegacyUtils.isFirefox() && ytConfig.firefoxNativeControls !== false) {
			showIframeControls = true;
		}

		return {
			autoplay: this.config.autoplay ? 1 : 0,
			controls: showIframeControls ? 1 : 0,
			enablejsapi: 1,
			origin: LegacyUtils.getPageOrigin(),
			rel: 0,
			modestbranding: 1,
			playsinline: 1,
			fs: showIframeControls && this.config.ui && this.config.ui.showFullscreen !== false ? 1 : 0
		};
	};

	YouTubeTech.prototype._getYouTubeHost = function() {
		return LegacyUtils.getYouTubeHost(this.config);
	};

	YouTubeTech.prototype.init = function(callback) {
		var self = this;

		this._videoId = LegacyUtils.extractYouTubeId(this.options.src || '');

		LegacyUtils.loadYouTubeIframeApi(function(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			self._createPlayer(callback);
		});
	};

	YouTubeTech.prototype._createPlayer = function(callback) {
		var self = this;

		this.playerEl = LegacyUtils.createElement('div', 'lp-youtube-host');
		this.playerEl.id = 'lp-yt-' + new Date().getTime();
		this.elContainer.appendChild(this.playerEl);

		this.ytPlayer = new YT.Player(this.playerEl.id, {
			host: this._getYouTubeHost(),
			width: this.config.width || 640,
			height: this.config.height || 360,
			videoId: this._videoId,
			playerVars: this._getPlayerVars(),
			events: {
				onReady: function(event) {
					self._isReady = true;
					if (self._pendingVideoId && self.ytPlayer.loadVideoById) {
						self.ytPlayer.loadVideoById(self._pendingVideoId);
						self._pendingVideoId = null;
					}
					self._emit('ready', event);
					self._emit('canplay', event);
					self._emitQualityChange();
					if (callback) {
						callback(null, self);
					}
				},
				onStateChange: function(event) {
					self._onStateChange(event);
				},
				onPlaybackQualityChange: function(event) {
					self._onQualityChange(event);
				},
				onError: function(event) {
					self._emit('error', event);
					if (callback) {
						callback(event);
					}
				}
			}
		});
	};

	YouTubeTech.prototype._onStateChange = function(event) {
		var state = event.data;

		if (state === YT_STATE.PLAYING) {
			this._startTimeUpdate();
			this._emit('play', event);
		} else if (state === YT_STATE.PAUSED) {
			this._stopTimeUpdate();
			this._emit('pause', event);
		} else if (state === YT_STATE.ENDED) {
			this._stopTimeUpdate();
			this._emit('ended', event);
		} else if (state === YT_STATE.CUED || state === YT_STATE.UNSTARTED) {
			this._emit('canplay', event);
			this._emitQualityChange();
		}
	};

	YouTubeTech.prototype._onQualityChange = function(event) {
		var quality;

		if (this.ytPlayer && this.ytPlayer.getPlaybackQuality) {
			quality = this.ytPlayer.getPlaybackQuality();
			if (quality) {
				this._quality = quality;
			}
		}
		this._emit('qualitychange', { quality: this._quality, event: event });
	};

	YouTubeTech.prototype._emitQualityChange = function() {
		var quality = this._quality || 'auto';

		if (this.ytPlayer && this.ytPlayer.getPlaybackQuality) {
			quality = this.ytPlayer.getPlaybackQuality() || quality;
			this._quality = quality;
		}
		this._emit('qualitychange', { quality: quality });
	};

	YouTubeTech.prototype._qualityLabel = function(level) {
		var lang = (this.config.ui && this.config.ui.lang) || 'es';

		if (level === 'auto' || level === 'default') {
			if (window.LegacyI18n) {
				return LegacyI18n.t('qualityAuto', lang);
			}
			return 'Auto';
		}

		if (window.LegacyI18n && LegacyI18n.youtubeQualityLabel) {
			return LegacyI18n.youtubeQualityLabel(level, lang);
		}
		return level;
	};

	YouTubeTech.prototype.getQualities = function() {
		var levels = [];
		var available = [];
		var i;
		var level;
		var result = [{ id: 'auto', label: this._qualityLabel('auto') }];

		if (!this.ytPlayer || !this.ytPlayer.getAvailableQualityLevels) {
			return result;
		}

		available = this.ytPlayer.getAvailableQualityLevels() || [];

		for (i = 0; i < YT_QUALITY_ORDER.length; i++) {
			level = YT_QUALITY_ORDER[i];
			if (available.indexOf(level) !== -1) {
				levels.push(level);
			}
		}

		for (i = 0; i < available.length; i++) {
			level = available[i];
			if (levels.indexOf(level) === -1 && level !== 'auto' && level !== 'unknown') {
				levels.push(level);
			}
		}

		for (i = 0; i < levels.length; i++) {
			result.push({ id: levels[i], label: this._qualityLabel(levels[i]) });
		}

		return result;
	};

	YouTubeTech.prototype.setQuality = function(value) {
		var quality = value || 'auto';

		this._quality = quality;

		if (!this.ytPlayer || !this.ytPlayer.setPlaybackQuality) {
			return;
		}

		if (quality === 'auto') {
			this.ytPlayer.setPlaybackQuality('default');
		} else {
			this.ytPlayer.setPlaybackQuality(quality);
		}

		this._emitQualityChange();
	};

	YouTubeTech.prototype._startTimeUpdate = function() {
		var self = this;

		this._stopTimeUpdate();
		this._timeUpdateTimer = window.setInterval(function() {
			self._emit('timeupdate', {});
		}, 500);
	};

	YouTubeTech.prototype._stopTimeUpdate = function() {
		if (this._timeUpdateTimer !== null) {
			window.clearInterval(this._timeUpdateTimer);
			this._timeUpdateTimer = null;
		}
	};

	YouTubeTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	YouTubeTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	YouTubeTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	YouTubeTech.prototype.play = function() {
		if (this.ytPlayer && this.ytPlayer.playVideo) {
			this.ytPlayer.playVideo();
		}
	};

	YouTubeTech.prototype.pause = function() {
		if (this.ytPlayer && this.ytPlayer.pauseVideo) {
			this.ytPlayer.pauseVideo();
		}
	};

	YouTubeTech.prototype.setSrc = function(src) {
		var videoId = LegacyUtils.extractYouTubeId(src);

		this._videoId = videoId;

		if (!this.ytPlayer) {
			return;
		}

		if (!this._isReady) {
			this._pendingVideoId = videoId;
			return;
		}

		if (this.ytPlayer.loadVideoById) {
			this.ytPlayer.loadVideoById(videoId);
		} else if (this.ytPlayer.cueVideoById) {
			this.ytPlayer.cueVideoById(videoId);
		}

		this._emit('src', { src: src });
	};

	YouTubeTech.prototype.getSrc = function() {
		if (!this._videoId) {
			return '';
		}
		return 'https://www.youtube.com/watch?v=' + this._videoId;
	};

	YouTubeTech.prototype.getCurrentTime = function() {
		if (this.ytPlayer && this.ytPlayer.getCurrentTime) {
			return this.ytPlayer.getCurrentTime() || 0;
		}
		return 0;
	};

	YouTubeTech.prototype.setCurrentTime = function(time) {
		if (this.ytPlayer && this.ytPlayer.seekTo) {
			this.ytPlayer.seekTo(time, true);
		}
	};

	YouTubeTech.prototype.getDuration = function() {
		if (this.ytPlayer && this.ytPlayer.getDuration) {
			return this.ytPlayer.getDuration() || 0;
		}
		return 0;
	};

	YouTubeTech.prototype.getVolume = function() {
		if (this.ytPlayer && this.ytPlayer.getVolume) {
			return (this.ytPlayer.getVolume() || 0) / 100;
		}
		return 1;
	};

	YouTubeTech.prototype.setVolume = function(value) {
		if (this.ytPlayer && this.ytPlayer.setVolume) {
			this.ytPlayer.setVolume(Math.round(value * 100));
			this._emit('volumechange', {});
		}
	};

	YouTubeTech.prototype.isMuted = function() {
		if (this.ytPlayer && this.ytPlayer.isMuted) {
			return this.ytPlayer.isMuted();
		}
		return false;
	};

	YouTubeTech.prototype.setMuted = function(muted) {
		if (!this.ytPlayer) {
			return;
		}
		if (muted && this.ytPlayer.mute) {
			this.ytPlayer.mute();
		} else if (!muted && this.ytPlayer.unMute) {
			this.ytPlayer.unMute();
		}
		this._emit('volumechange', {});
	};

	YouTubeTech.prototype.isPaused = function() {
		if (this.ytPlayer && this.ytPlayer.getPlayerState) {
			return this.ytPlayer.getPlayerState() !== YT_STATE.PLAYING;
		}
		return true;
	};

	YouTubeTech.prototype.destroy = function() {
		this._stopTimeUpdate();
		this._isReady = false;
		this._pendingVideoId = null;

		if (this.ytPlayer && this.ytPlayer.destroy) {
			try {
				this.ytPlayer.destroy();
			} catch (ignore) {}
		}

		this.ytPlayer = null;

		if (this.playerEl && this.playerEl.parentNode) {
			this.playerEl.innerHTML = '';
			this.playerEl.parentNode.removeChild(this.playerEl);
		}

		this.playerEl = null;
	};

	window.LegacyYouTubeTech = YouTubeTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech YouTube IE7/8 (html5-youtube compat) */
(function(window, LegacyUtils) {
	'use strict';

	function YouTubeCompatTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.playerEl = null;
		this.player = null;
		this.eventTarget = document.createElement('span');
		this._timeUpdateTimer = null;
	}

	YouTubeCompatTech.isSupported = function() {
		if (typeof window.youtube !== 'function') {
			return false;
		}
		if (LegacyUtils.isIE8OrBelow && LegacyUtils.isIE8OrBelow()) {
			return !!(window.swfobject && window.swfobject.embedSWF && LegacyUtils.hasFlashPlugin());
		}
		return true;
	};

	YouTubeCompatTech.prototype._failInit = function(callback, detail) {
		var err = new Error(LegacyUtils.formatYoutubeSwfError(detail));
		if (callback) {
			callback(err);
		}
		return err;
	};

	YouTubeCompatTech.prototype.init = function(callback) {
		var self = this;
		var videoId = LegacyUtils.extractYouTubeId(this.options.src || '');

		if (LegacyUtils.isIE8OrBelow && LegacyUtils.isIE8OrBelow()) {
			if (LegacyUtils.isDocumentModeTooLow && LegacyUtils.isDocumentModeTooLow()) {
				this._failInit(callback, 'Modo documento IE' + LegacyUtils.getDocumentMode() + ' incompatible.');
				return;
			}
			if (!window.swfobject || !window.swfobject.embedSWF) {
				this._failInit(callback, 'swfobject no cargado (polyfills con ?swf=1).');
				return;
			}
			if (!LegacyUtils.hasFlashPlugin()) {
				this._failInit(callback, 'Flash Player no detectado.');
				return;
			}
		}

		if (!YouTubeCompatTech.isSupported()) {
			this._failInit(callback, 'html5-youtube compat no esta listo.');
			return;
		}

		this.playerEl = LegacyUtils.createElement('div', 'lp-youtube-host');
		this.elContainer.appendChild(this.playerEl);

		this.player = window.youtube({
			el: this.playerEl,
			id: videoId,
			controls: this._showYoutubeChrome() ? 1 : 0,
			autoplay: this.config.autoplay ? 1 : 0,
			enablejsapi: 1,
			origin: LegacyUtils.getPageOrigin()
		});

		this._bindPlayerEvents();

		this.player.on('ready', function() {
			self._emit('ready', {});
			self._emit('canplay', {});
			self._startTimeUpdate();
			if (callback) {
				callback(null, self);
			}
		});

		this.player.on('error', function(event) {
			var payload = event || {};
			if (!payload.message) {
				payload.message = LegacyUtils.formatYoutubeSwfError('El SWF de YouTube no pudo reproducir este video.');
			}
			self._emit('error', payload);
			if (callback) {
				callback(payload);
			}
		});
	};

	YouTubeCompatTech.prototype._showYoutubeChrome = function() {
		return this.config.controls !== false && this.config.ui && this.config.ui.customControls === false;
	};

	YouTubeCompatTech.prototype._bindPlayerEvents = function() {
		var self = this;
		var map = ['play', 'pause', 'ended', 'durationchange', 'volumechange', 'error', 'canplay'];
		var i;
		var type;

		for (i = 0; i < map.length; i++) {
			type = map[i];
			this.player.on(type, (function(eventType) {
				return function(event) {
					self._emit(eventType, event);
				};
			}(type)));
		}
	};

	YouTubeCompatTech.prototype._startTimeUpdate = function() {
		var self = this;
		this._stopTimeUpdate();
		this._timeUpdateTimer = window.setInterval(function() {
			self._emit('timeupdate', {});
		}, 500);
	};

	YouTubeCompatTech.prototype._stopTimeUpdate = function() {
		if (this._timeUpdateTimer !== null) {
			window.clearInterval(this._timeUpdateTimer);
			this._timeUpdateTimer = null;
		}
	};

	YouTubeCompatTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	YouTubeCompatTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	YouTubeCompatTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	YouTubeCompatTech.prototype.play = function() {
		if (this.player) {
			this.player.play();
		}
	};

	YouTubeCompatTech.prototype.pause = function() {
		if (this.player) {
			this.player.pause();
		}
	};

	YouTubeCompatTech.prototype.setSrc = function(src) {
		var videoId = LegacyUtils.extractYouTubeId(src);
		if (!this.player) {
			return;
		}
		if (typeof this.player.src === 'function') {
			this.player.src(videoId);
		} else {
			this.player.src = videoId;
		}
		this._emit('src', { src: src });
	};

	YouTubeCompatTech.prototype.getSrc = function() {
		if (!this.player) {
			return '';
		}
		if (typeof this.player.currentSrc === 'function') {
			return this.player.currentSrc();
		}
		return this.player.currentSrc || '';
	};

	YouTubeCompatTech.prototype.getCurrentTime = function() {
		if (!this.player) {
			return 0;
		}
		if (typeof this.player.currentTime === 'function') {
			return this.player.currentTime();
		}
		return this.player.currentTime || 0;
	};

	YouTubeCompatTech.prototype.setCurrentTime = function(time) {
		if (!this.player) {
			return;
		}
		if (typeof this.player.currentTime === 'function') {
			this.player.currentTime(time);
		} else {
			this.player.currentTime = time;
		}
	};

	YouTubeCompatTech.prototype.getDuration = function() {
		return this.player ? (this.player.duration || 0) : 0;
	};

	YouTubeCompatTech.prototype.getVolume = function() {
		if (!this.player) {
			return 1;
		}
		if (typeof this.player.volume === 'function') {
			return this.player.volume();
		}
		return this.player.volume;
	};

	YouTubeCompatTech.prototype.setVolume = function(value) {
		if (!this.player) {
			return;
		}
		if (typeof this.player.volume === 'function') {
			this.player.volume(value);
		} else {
			this.player.volume = value;
		}
		this._emit('volumechange', {});
	};

	YouTubeCompatTech.prototype.isMuted = function() {
		if (!this.player) {
			return false;
		}
		if (typeof this.player.muted === 'function') {
			return this.player.muted();
		}
		return !!this.player.muted;
	};

	YouTubeCompatTech.prototype.setMuted = function(muted) {
		if (!this.player) {
			return;
		}
		if (typeof this.player.muted === 'function') {
			this.player.muted(muted);
		} else {
			this.player.muted = muted;
		}
		this._emit('volumechange', {});
	};

	YouTubeCompatTech.prototype.isPaused = function() {
		return this.player ? !!this.player.paused : true;
	};

	YouTubeCompatTech.prototype.destroy = function() {
		this._stopTimeUpdate();
		if (this.player && this.player.destroy) {
			this.player.destroy();
		}
		this.player = null;
		if (this.playerEl && this.playerEl.parentNode) {
			this.playerEl.parentNode.removeChild(this.playerEl);
		}
		this.playerEl = null;
	};

	window.LegacyYouTubeCompatTech = YouTubeCompatTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech Vimeo */
(function(window, LegacyUtils) {
	'use strict';

	function VimeoTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.iframe = null;
		this.player = null;
		this.eventTarget = document.createElement('span');
		this._videoId = '';
		this._timeUpdateTimer = null;
	}

	VimeoTech.isSupported = function() {
		return !LegacyUtils.isLegacyIE() && typeof document.createElement !== 'undefined';
	};

	VimeoTech.prototype.init = function(callback) {
		var self = this;

		this._videoId = LegacyUtils.extractVimeoId(this.options.src || '');

		LegacyUtils.loadVimeoApi(function(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			self._createPlayer(callback);
		});
	};

	VimeoTech.prototype._createPlayer = function(callback) {
		var self = this;
		var useNativeChrome = this.config.controls !== false &&
			(!this.config.ui || this.config.ui.customControls === false);

		this.iframe = document.createElement('iframe');
		this.iframe.className = 'lp-vimeo-iframe';
		this.iframe.setAttribute('frameborder', '0');
		this.iframe.setAttribute('allowfullscreen', '1');
		this.iframe.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture');
		this.iframe.width = this.config.width || 640;
		this.iframe.height = this.config.height || 360;
		this.iframe.src = 'https://player.vimeo.com/video/' + this._videoId +
			'?api=1' + (useNativeChrome ? '' : '&controls=0');

		this.elContainer.appendChild(this.iframe);
		this.player = new Vimeo.Player(this.iframe);

		this.player.on('play', function() {
			self._startTimeUpdate();
			self._emit('play', {});
		});
		this.player.on('pause', function() {
			self._stopTimeUpdate();
			self._emit('pause', {});
		});
		this.player.on('ended', function() {
			self._stopTimeUpdate();
			self._emit('ended', {});
		});
		this.player.on('error', function(event) {
			self._emit('error', event);
		});

		this._whenReady(function(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			self._emit('ready', {});
			self._emit('canplay', {});
			if (callback) {
				callback(null, self);
			}
		});
	};

	VimeoTech.prototype._whenReady = function(callback) {
		if (this.player.ready) {
			this.player.ready().then(function() {
				callback(null);
			}, function(err) {
				callback(err);
			});
			return;
		}

		this.player.on('loaded', function() {
			callback(null);
		});
	};

	VimeoTech.prototype._startTimeUpdate = function() {
		var self = this;
		this._stopTimeUpdate();
		this._timeUpdateTimer = window.setInterval(function() {
			if (self.player.getCurrentTime) {
				self.player.getCurrentTime().then(function(t) {
					self._cachedTime = t;
				});
			}
			if (self.player.getDuration) {
				self.player.getDuration().then(function(d) {
					self._cachedDuration = d;
				});
			}
			if (self.player.getPaused) {
				self.player.getPaused().then(function(p) {
					self._cachedPaused = p;
				});
			}
			self._emit('timeupdate', {});
		}, 500);
	};

	VimeoTech.prototype._stopTimeUpdate = function() {
		if (this._timeUpdateTimer !== null) {
			window.clearInterval(this._timeUpdateTimer);
			this._timeUpdateTimer = null;
		}
	};

	VimeoTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	VimeoTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	VimeoTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	VimeoTech.prototype.play = function() {
		if (this.player && this.player.play) {
			this.player.play();
		}
	};

	VimeoTech.prototype.pause = function() {
		if (this.player && this.player.pause) {
			this.player.pause();
		}
	};

	VimeoTech.prototype.setSrc = function(src) {
		var videoId = LegacyUtils.extractVimeoId(src);
		this._videoId = videoId;

		if (this.player && this.player.loadVideo) {
			this.player.loadVideo(videoId);
			this._emit('src', { src: src });
		}
	};

	VimeoTech.prototype.getSrc = function() {
		if (!this._videoId) {
			return '';
		}
		return 'https://vimeo.com/' + this._videoId;
	};

	VimeoTech.prototype.getCurrentTime = function() {
		return this._cachedTime || 0;
	};

	VimeoTech.prototype.setCurrentTime = function(time) {
		if (this.player && this.player.setCurrentTime) {
			this.player.setCurrentTime(time);
		}
	};

	VimeoTech.prototype.getDuration = function() {
		return this._cachedDuration || 0;
	};

	VimeoTech.prototype.getVolume = function() {
		return this._cachedVolume !== undefined ? this._cachedVolume : 1;
	};

	VimeoTech.prototype.setVolume = function(value) {
		var self = this;
		if (this.player && this.player.setVolume) {
			this.player.setVolume(value).then(function() {
				self._cachedVolume = value;
				self._emit('volumechange', {});
			});
		}
	};

	VimeoTech.prototype.isMuted = function() {
		return !!this._cachedMuted;
	};

	VimeoTech.prototype.setMuted = function(muted) {
		var self = this;
		if (!this.player) {
			return;
		}
		if (muted && this.player.setMuted) {
			this.player.setMuted(true).then(function() {
				self._cachedMuted = true;
				self._emit('volumechange', {});
			});
		} else if (!muted && this.player.setMuted) {
			this.player.setMuted(false).then(function() {
				self._cachedMuted = false;
				self._emit('volumechange', {});
			});
		}
	};

	VimeoTech.prototype.isPaused = function() {
		return this._cachedPaused !== false;
	};

	VimeoTech.prototype.destroy = function() {
		this._stopTimeUpdate();
		if (this.player && this.player.destroy) {
			this.player.destroy()['catch'](function() {});
		}
		this.player = null;
		if (this.iframe && this.iframe.parentNode) {
			this.iframe.parentNode.removeChild(this.iframe);
		}
		this.iframe = null;
	};

	window.LegacyVimeoTech = VimeoTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech Dailymotion */
(function(window, LegacyUtils) {
	'use strict';

	function DailymotionTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.hostEl = null;
		this.player = null;
		this.eventTarget = document.createElement('span');
		this._videoId = '';
		this._cachedTime = 0;
		this._cachedDuration = 0;
		this._cachedVolume = 1;
		this._cachedMuted = false;
		this._cachedPaused = true;
		this._timeUpdateTimer = null;
	}

	DailymotionTech.isSupported = function() {
		return !LegacyUtils.isLegacyIE() && typeof document.createElement !== 'undefined';
	};

	DailymotionTech.prototype.init = function(callback) {
		var self = this;

		this._videoId = LegacyUtils.extractDailymotionId(this.options.src || '');

		LegacyUtils.loadDailymotionApi(this.config.dailymotion, function(err) {
			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}
			self._createPlayer(callback);
		});
	};

	DailymotionTech.prototype._createPlayer = function(callback) {
		var self = this;
		var useNativeChrome = this.config.controls !== false &&
			(!this.config.ui || this.config.ui.customControls === false);
		var params = {
			autoplay: this.config.autoplay ? 1 : 0,
			mute: this.config.muted ? 1 : 0
		};

		if (!useNativeChrome) {
			params.controls = 0;
		}

		this.hostEl = LegacyUtils.createElement('div', 'lp-dailymotion-host');
		this.hostEl.id = 'lp-dm-' + String(Math.random()).replace('.', '');
		this.elContainer.appendChild(this.hostEl);

		this.player = window.DM.player(this.hostEl, {
			video: this._videoId,
			width: this.config.width || 640,
			height: this.config.height || 360,
			params: params
		});

		this.player.addEventListener('play', function() {
			self._startTimeUpdate();
			self._emit('play', {});
		});
		this.player.addEventListener('pause', function() {
			self._stopTimeUpdate();
			self._emit('pause', {});
		});
		this.player.addEventListener('ended', function() {
			self._stopTimeUpdate();
			self._emit('ended', {});
		});
		this.player.addEventListener('error', function(event) {
			self._emit('error', event);
		});
		this.player.addEventListener('apiready', function() {
			self._refreshState();
			self._emit('ready', {});
			self._emit('canplay', {});
			if (callback) {
				callback(null, self);
			}
		});
	};

	DailymotionTech.prototype._refreshState = function() {
		var self = this;
		if (!this.player) {
			return;
		}
		if (this.player.getCurrentTime) {
			this.player.getCurrentTime(function(t) {
				self._cachedTime = t || 0;
			});
		}
		if (this.player.getDuration) {
			this.player.getDuration(function(d) {
				self._cachedDuration = d || 0;
				self._emit('durationchange', {});
			});
		}
		if (this.player.getVolume) {
			this.player.getVolume(function(v) {
				self._cachedVolume = typeof v === 'number' ? v / 100 : 1;
			});
		}
	};

	DailymotionTech.prototype._startTimeUpdate = function() {
		var self = this;
		this._stopTimeUpdate();
		this._timeUpdateTimer = window.setInterval(function() {
			self._refreshState();
			self._emit('timeupdate', {});
		}, 500);
	};

	DailymotionTech.prototype._stopTimeUpdate = function() {
		if (this._timeUpdateTimer !== null) {
			window.clearInterval(this._timeUpdateTimer);
			this._timeUpdateTimer = null;
		}
	};

	DailymotionTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	DailymotionTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	DailymotionTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	DailymotionTech.prototype.play = function() {
		if (this.player && this.player.play) {
			this.player.play();
		}
	};

	DailymotionTech.prototype.pause = function() {
		if (this.player && this.player.pause) {
			this.player.pause();
		}
	};

	DailymotionTech.prototype.setSrc = function(src) {
		var videoId = LegacyUtils.extractDailymotionId(src);
		this._videoId = videoId;
		if (this.player && this.player.load) {
			this.player.load(videoId);
			this._emit('src', { src: src });
		}
	};

	DailymotionTech.prototype.getSrc = function() {
		if (!this._videoId) {
			return '';
		}
		return 'https://www.dailymotion.com/video/' + this._videoId;
	};

	DailymotionTech.prototype.getCurrentTime = function() {
		return this._cachedTime || 0;
	};

	DailymotionTech.prototype.setCurrentTime = function(time) {
		if (this.player && this.player.seek) {
			this.player.seek(time);
		}
	};

	DailymotionTech.prototype.getDuration = function() {
		return this._cachedDuration || 0;
	};

	DailymotionTech.prototype.getVolume = function() {
		return this._cachedVolume !== undefined ? this._cachedVolume : 1;
	};

	DailymotionTech.prototype.setVolume = function(value) {
		var self = this;
		if (this.player && this.player.setVolume) {
			this.player.setVolume(Math.round(value * 100));
			self._cachedVolume = value;
			self._emit('volumechange', {});
		}
	};

	DailymotionTech.prototype.isMuted = function() {
		return !!this._cachedMuted;
	};

	DailymotionTech.prototype.setMuted = function(muted) {
		var self = this;
		if (!this.player) {
			return;
		}
		if (muted && this.player.setMuted) {
			this.player.setMuted(true);
			self._cachedMuted = true;
			self._emit('volumechange', {});
		} else if (!muted && this.player.setMuted) {
			this.player.setMuted(false);
			self._cachedMuted = false;
			self._emit('volumechange', {});
		}
	};

	DailymotionTech.prototype.isPaused = function() {
		return this._cachedPaused !== false;
	};

	DailymotionTech.prototype.getQualities = function() {
		return [{ id: 'auto', label: 'Auto' }];
	};

	DailymotionTech.prototype.destroy = function() {
		this._stopTimeUpdate();
		if (this.player && this.player.destroy) {
			try {
				this.player.destroy();
			} catch (ignore) {}
		}
		this.player = null;
		if (this.hostEl && this.hostEl.parentNode) {
			this.hostEl.parentNode.removeChild(this.hostEl);
		}
		this.hostEl = null;
	};

	window.LegacyDailymotionTech = DailymotionTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - tech Flash para IE7/8 (video local MP4) */
(function(window, LegacyUtils) {
	'use strict';

	function FlashTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.hostEl = null;
		this.objectEl = null;
		this._src = '';
		this._playing = false;
		this._id = 'lp-flash-' + (new Date().getTime());
	}

	FlashTech.isSupported = function() {
		return LegacyUtils.hasFlashPlugin();
	};

	FlashTech.canPlaySrc = function(src) {
		var value = (src || '').toString().toLowerCase();
		if (!value) {
			return false;
		}
		if (/^blob:|^file:/.test(value)) {
			return true;
		}
		return /\.mp4(\?|#|$)/i.test(value) || /\.flv(\?|#|$)/i.test(value);
	};

	FlashTech.prototype._getFlashConfig = function() {
		return LegacyUtils.extend({
			swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf',
			width: 640,
			height: 360,
			wmode: 'opaque',
			allowScriptAccess: 'always'
		}, this.config.flash || {});
	};

	FlashTech.prototype._buildFlashVars = function(src) {
		var escaped = (src || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
		return 'config={clip:{url:"' + escaped + '",autoPlay:false,provider:"http"}}';
	};

	FlashTech.prototype.init = function(callback) {
		var self = this;
		var flashCfg = this._getFlashConfig();

		this.hostEl = LegacyUtils.createElement('div', 'lp-flash-host');
		this.hostEl.id = this._id;
		this.hostEl.style.width = '100%';
		this.hostEl.style.minHeight = (flashCfg.height || 360) + 'px';
		this.elContainer.appendChild(this.hostEl);

		if (this.options.src) {
			this.setSrc(this.options.src);
		}

		if (callback) {
			callback(null, self);
		}
	};

	FlashTech.prototype._embed = function(src) {
		var flashCfg = this._getFlashConfig();
		var width = this.config.width || flashCfg.width || 640;
		var height = this.config.height || flashCfg.height || 360;
		var flashvars = this._buildFlashVars(src);
		var html = '';

		if (this.hostEl) {
			this.hostEl.innerHTML = '';
		}

		if (window.swfobject && swfobject.embedSWF) {
			swfobject.embedSWF(
				flashCfg.swfUrl,
				this._id,
				width,
				height,
				'9.0.0',
				flashCfg.expressInstallSwfUrl || false,
				{ flashvars: flashvars },
				{
					allowScriptAccess: flashCfg.allowScriptAccess || 'always',
					wmode: flashCfg.wmode || 'opaque',
					allowfullscreen: 'true'
				},
				{ id: this._id + '-obj', name: this._id + '-obj' }
			);
			this.objectEl = document.getElementById(this._id + '-obj') || document.getElementById(this._id);
			return;
		}

		html += '<object classid="clsid:D27CDB6E-AE6D-11cf-96B8-444553540000" width="' + width + '" height="' + height + '" id="' + this._id + '-obj">';
		html += '<param name="movie" value="' + flashCfg.swfUrl + '">';
		html += '<param name="flashvars" value="' + flashvars + '">';
		html += '<param name="allowScriptAccess" value="' + (flashCfg.allowScriptAccess || 'always') + '">';
		html += '<param name="wmode" value="' + (flashCfg.wmode || 'opaque') + '">';
		html += '<param name="allowFullScreen" value="true">';
		html += '<embed src="' + flashCfg.swfUrl + '" flashvars="' + flashvars + '" type="application/x-shockwave-flash" width="' + width + '" height="' + height + '" allowScriptAccess="' + (flashCfg.allowScriptAccess || 'always') + '" wmode="' + (flashCfg.wmode || 'opaque') + '" allowfullscreen="true"></embed>';
		html += '</object>';

		if (this.hostEl) {
			this.hostEl.innerHTML = html;
			this.objectEl = this.hostEl.getElementsByTagName('object')[0] || this.hostEl.getElementsByTagName('embed')[0];
		}
	};

	FlashTech.prototype._callFlash = function(method) {
		var obj = this.objectEl;
		var fn;

		if (!obj) {
			return false;
		}

		try {
			if (obj[method]) {
				obj[method]();
				return true;
			}
			fn = obj[method];
			if (typeof fn === 'function') {
				fn.call(obj);
				return true;
			}
		} catch (e) {
			return false;
		}

		return false;
	};

	FlashTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	FlashTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	FlashTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	FlashTech.prototype.play = function() {
		if (!this._callFlash('play')) {
			if (this._src) {
				this._embed(this._src.replace(/autoPlay:false/, 'autoPlay:true'));
			}
		}
		this._playing = true;
		this._emit('play', {});
	};

	FlashTech.prototype.pause = function() {
		this._callFlash('pause');
		this._playing = false;
		this._emit('pause', {});
	};

	FlashTech.prototype.setSrc = function(src) {
		this._src = src;
		this._playing = false;
		this._embed(src);
		this._emit('src', { src: src });
	};

	FlashTech.prototype.getSrc = function() {
		return this._src;
	};

	FlashTech.prototype.getCurrentTime = function() {
		return 0;
	};

	FlashTech.prototype.setCurrentTime = function() {
		/* Flowplayer 3 vía ExternalInterface no expuesto de forma uniforme en IE8 */
	};

	FlashTech.prototype.getDuration = function() {
		return 0;
	};

	FlashTech.prototype.getVolume = function() {
		return 1;
	};

	FlashTech.prototype.setVolume = function() {
	};

	FlashTech.prototype.isMuted = function() {
		return false;
	};

	FlashTech.prototype.setMuted = function() {
	};

	FlashTech.prototype.isPaused = function() {
		return !this._playing;
	};

	FlashTech.prototype.destroy = function() {
		if (this.hostEl && this.hostEl.parentNode) {
			this.hostEl.parentNode.removeChild(this.hostEl);
		}
		this.hostEl = null;
		this.objectEl = null;
	};

	window.LegacyFlashTech = FlashTech;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - registro de Service Worker (modo offline) */
(function(window, LegacyUtils) {
	'use strict';

	var LegacyOffline = {};

	LegacyOffline.isSupported = function() {
		if (window.LegacyUtils && LegacyUtils.isIE8OrBelow()) {
			return false;
		}
		return !!(navigator.serviceWorker && navigator.serviceWorker.register);
	};

	LegacyOffline.canRegister = function() {
		var loc = window.location;
		if (!LegacyOffline.isSupported()) {
			return false;
		}
		return loc.protocol === 'https:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
	};

	LegacyOffline.register = function(config, callback) {
		var offlineCfg = (config && config.offline) || {};
		var swUrl = offlineCfg.swUrl || '/site/sw.js';
		var scope = offlineCfg.scope || '/site/';

		if (offlineCfg.enabled === false) {
			if (callback) {
				callback(null, false);
			}
			return;
		}

		if (!LegacyOffline.canRegister()) {
			if (callback) {
				callback(null, false);
			}
			return;
		}

		navigator.serviceWorker.register(swUrl, { scope: scope }).then(function(registration) {
			if (callback) {
				callback(null, registration);
			}
		})['catch'](function(err) {
			if (callback) {
				callback(err, null);
			}
		});
	};

	LegacyOffline.unregister = function(callback) {
		if (!LegacyOffline.isSupported() || !navigator.serviceWorker.getRegistration) {
			if (callback) {
				callback(null);
			}
			return;
		}

		navigator.serviceWorker.getRegistration().then(function(registration) {
			if (registration) {
				return registration.unregister();
			}
			return false;
		}).then(function() {
			if (callback) {
				callback(null);
			}
		})['catch'](function(err) {
			if (window.LegacyDebug && LegacyDebug.isEnabled && LegacyDebug.isEnabled()) {
				LegacyDebug.warn('unregister SW', err.message || err);
			}
			if (callback) {
				callback(null);
			}
		});
	};

	window.LegacyOffline = LegacyOffline;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - i18n ES/EN */
(function(window) {
	'use strict';

	var STRINGS = {
		es: {
			controls: 'Controles de video',
			play: 'Play',
			pause: 'Pausa',
			mute: 'Mute',
			unmute: 'Unmute',
			fullscreen: 'Pantalla completa',
			exitFullscreen: 'Salir',
			prev: 'Anterior en lista',
			next: 'Siguiente en lista',
			seekBack: 'Retroceder 5 s',
			seekForward: 'Avanzar 5 s',
			volDown: 'Bajar volumen',
			volUp: 'Subir volumen',
			progress: 'Progreso',
			volume: 'Volumen',
			subtitles: 'Subtítulos',
			subtitlesOn: 'Subtítulos activos',
			subtitlesActivate: 'Activar subtítulos',
			subtitlesOff: 'Desactivados',
			settings: 'Ajustes',
			settingsTitle: 'Ajustes del reproductor',
			settingsVolume: 'Volumen',
			settingsSubtitles: 'Subtítulos',
			settingsQuality: 'Calidad',
			settingsClose: 'Cerrar',
			qualityAuto: 'Automática',
			qualityHd2160: '2160p (4K)',
			qualityHd1440: '1440p',
			qualityHd1080: '1080p',
			qualityHd720: '720p',
			qualityLarge: '480p',
			qualityMedium: '360p',
			qualitySmall: '240p',
			qualityTiny: '144p',
			legacyNoticeDocMode: 'Modo documento IE{mode} demasiado antiguo para este reproductor. Use DOCTYPE HTML5 y modo IE8 estandar (meta X-UA-Compatible IE=8). Detectado: motor IE{mode}.',
			legacyNoticeNoSwf: 'IE7/8 sin video HTML5. Para YouTube o MP4 active Flash/SWF: ?profile=ie8&swf=1 (requiere Adobe Flash Player). Sin Flash use IE9+ o MP4 via proxy LAN.',
			legacyNoticeNoFlash: 'IE7/8: ?swf=1 activo pero no se detecto Adobe Flash Player. Instale Flash Player o use IE9+ con MP4.',
			pip: 'Picture-in-Picture',
			cast: 'Enviar a TV (Cast)',
			orsayPluginMissing: 'Plugin Samsung Player/SEF no disponible. En Maple/Orsay no hay video HTML5; use el widget en una TV Orsay o un perfil desktop (native).',
			castUnavailable: 'Chromecast no disponible en este navegador.',
			castSessionFailed: 'No se pudo iniciar la sesion Cast.',
			ariaPlaying: 'Reproduciendo',
			ariaPaused: 'Pausado'
		},
		en: {
			controls: 'Video controls',
			play: 'Play',
			pause: 'Pause',
			mute: 'Mute',
			unmute: 'Unmute',
			fullscreen: 'Fullscreen',
			exitFullscreen: 'Exit',
			prev: 'Previous in playlist',
			next: 'Next in playlist',
			seekBack: 'Seek back 5 s',
			seekForward: 'Seek forward 5 s',
			volDown: 'Volume down',
			volUp: 'Volume up',
			progress: 'Progress',
			volume: 'Volume',
			subtitles: 'Subtitles',
			subtitlesOn: 'Subtitles on',
			subtitlesActivate: 'Enable subtitles',
			subtitlesOff: 'Off',
			settings: 'Settings',
			settingsTitle: 'Player settings',
			settingsVolume: 'Volume',
			settingsSubtitles: 'Subtitles',
			settingsQuality: 'Quality',
			settingsClose: 'Close',
			qualityAuto: 'Auto',
			qualityHd2160: '2160p (4K)',
			qualityHd1440: '1440p',
			qualityHd1080: '1080p',
			qualityHd720: '720p',
			qualityLarge: '480p',
			qualityMedium: '360p',
			qualitySmall: '240p',
			qualityTiny: '144p',
			legacyNoticeDocMode: 'Document mode IE{mode} is too old for this player. Use HTML5 DOCTYPE and standard IE8 mode (meta X-UA-Compatible IE=8). Detected: IE{mode} engine.',
			legacyNoticeNoSwf: 'IE7/8 has no HTML5 video. For YouTube or MP4 enable Flash/SWF: ?profile=ie8&swf=1 (requires Adobe Flash Player). Without Flash use IE9+ or MP4 via LAN proxy.',
			legacyNoticeNoFlash: 'IE7/8: ?swf=1 is active but Adobe Flash Player was not detected. Install Flash Player or use IE9+ with MP4.',
			pip: 'Picture-in-Picture',
			cast: 'Cast to TV',
			orsayPluginMissing: 'Samsung Player/SEF plugin unavailable. Maple/Orsay has no HTML5 video; use the Orsay widget on a TV or a desktop (native) profile.',
			castUnavailable: 'Chromecast is not available in this browser.',
			castSessionFailed: 'Could not start a Cast session.',
			ariaPlaying: 'Playing',
			ariaPaused: 'Paused'
		}
	};

	var YT_QUALITY_KEYS = {
		hd2160: 'qualityHd2160',
		hd1440: 'qualityHd1440',
		hd1080: 'qualityHd1080',
		hd720: 'qualityHd720',
		large: 'qualityLarge',
		medium: 'qualityMedium',
		small: 'qualitySmall',
		tiny: 'qualityTiny'
	};

	window.LegacyI18n = {
		strings: STRINGS,

		resolveLang: function(ui) {
			var lang = (ui && ui.lang) || 'es';
			return STRINGS[lang] ? lang : 'es';
		},

		t: function(key, lang) {
			var bucket = STRINGS[lang] || STRINGS.es;
			return bucket[key] || STRINGS.es[key] || key;
		},

		format: function(template, vars) {
			var key;
			var out = template || '';
			if (!vars) {
				return out;
			}
			for (key in vars) {
				if (vars.hasOwnProperty(key)) {
					out = out.replace(new RegExp('\\{' + key + '\\}', 'g'), String(vars[key]));
				}
			}
			return out;
		},

		youtubeQualityLabel: function(level, lang) {
			var key = YT_QUALITY_KEYS[level];
			var bucket;

			if (key) {
				bucket = STRINGS[lang] || STRINGS.es;
				return bucket[key] || STRINGS.es[key] || level;
			}
			return level;
		}
	};
}(window));

/*! @preserve Legacy Player - barra de controles */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIControls(player, config) {
		this.player = player;
		this.config = config || {};
		this.ui = this.config.ui || {};
		this.lang = window.LegacyI18n ? LegacyI18n.resolveLang(this.ui) : 'es';
		this.el = player.el;
		this.root = null;
		this._listeners = [];
		this._build();
		this._bindPlayerEvents();
		this._updatePlaylistControls();
	}

	LegacyUIControls.prototype._t = function(key) {
		if (window.LegacyI18n) {
			return LegacyI18n.t(key, this.lang);
		}
		return key;
	};

	LegacyUIControls.prototype._build = function() {
		var ui = this.ui;
		var t = LegacyUtils.bind(this._t, this);

		this.root = LegacyUtils.createElement('div', 'lp-controls');
		this.root.setAttribute('role', 'toolbar');
		this.root.setAttribute('aria-label', t('controls'));

		this.playlistWrap = LegacyUtils.createElement('div', 'lp-playlist-controls');
		this.btnPrev = this._createButton('lp-btn-prev', t('prev'), 'prev');
		this.btnPrev.innerHTML = '&#9664;';
		this.playlistLabel = LegacyUtils.createElement('span', 'lp-playlist-label');
		this.playlistLabel.innerHTML = '';
		this.btnNext = this._createButton('lp-btn-next', t('next'), 'next');
		this.btnNext.innerHTML = '&#9654;';

		this.playlistWrap.appendChild(this.btnPrev);
		this.playlistWrap.appendChild(this.playlistLabel);
		this.playlistWrap.appendChild(this.btnNext);

		this.btnPlay = this._createButton('lp-btn-play', t('play'), 'play');
		this.timeCurrent = LegacyUtils.createElement('span', 'lp-time lp-time-current');
		this.timeCurrent.innerHTML = '0:00';
		this.timeSep = LegacyUtils.createElement('span', 'lp-time-sep');
		this.timeSep.innerHTML = '/';
		this.timeDuration = LegacyUtils.createElement('span', 'lp-time lp-time-duration');
		this.timeDuration.innerHTML = '0:00';

		this.progressControl = LegacyUtils.createSliderControl({
			className: 'lp-progress',
			min: 0,
			max: 1000,
			step: 50,
			value: 0,
			decLabel: '&#9664;',
			incLabel: '&#9654;',
			decTitle: t('seekBack'),
			incTitle: t('seekForward'),
			ariaLabel: t('progress'),
			formatValue: function(v) {
				return Math.round(v / 10) + '%';
			}
		});
		this.progress = this.progressControl.root;

		this.btnMute = this._createButton('lp-btn-mute', t('mute'), 'mute');
		this.volumeControl = LegacyUtils.createSliderControl({
			className: 'lp-volume',
			min: 0,
			max: 100,
			step: 10,
			value: 100,
			decLabel: '&#8722;',
			incLabel: '+',
			decTitle: t('volDown'),
			incTitle: t('volUp'),
			ariaLabel: t('volume'),
			formatValue: function(v) {
				return v + '%';
			}
		});
		this.volume = this.volumeControl.root;

		this.btnFullscreen = this._createButton('lp-btn-fullscreen', t('fullscreen'), 'fullscreen');
		this.btnSubtitles = this._createButton('lp-btn-subtitles', t('subtitles'), 'subtitles');
		this.btnSubtitles.innerHTML = 'CC';

		this.root.appendChild(this.playlistWrap);
		this.root.appendChild(this.btnPlay);
		this.root.appendChild(this.timeCurrent);
		this.root.appendChild(this.timeSep);
		this.root.appendChild(this.timeDuration);

		if (ui.showProgress !== false) {
			this.root.appendChild(this.progress);
		} else {
			this.progress.style.display = 'none';
		}

		if (ui.showVolume !== false) {
			this.root.appendChild(this.btnMute);
			this.root.appendChild(this.volume);
		} else {
			this.btnMute.style.display = 'none';
			this.volume.style.display = 'none';
		}

		if (ui.showFullscreen !== false) {
			this.root.appendChild(this.btnFullscreen);
		} else {
			this.btnFullscreen.style.display = 'none';
		}

		if (ui.showPiP !== false && LegacyUtils.isPictureInPictureSupported && LegacyUtils.isPictureInPictureSupported()) {
			this.btnPiP = this._createButton('lp-btn-pip', t('pip'), 'pip');
			this.btnPiP.innerHTML = 'PiP';
			this.root.appendChild(this.btnPiP);
		}

		if (ui.showCast && LegacyUtils.isCastAvailable && LegacyUtils.isCastAvailable()) {
			this.btnCast = this._createButton('lp-btn-cast', t('cast'), 'cast');
			this.btnCast.innerHTML = 'Cast';
			this.root.appendChild(this.btnCast);
		}

		if (ui.showSubtitles !== false) {
			this.root.appendChild(this.btnSubtitles);
			this.btnSubtitles.style.display = 'none';
		} else {
			this.btnSubtitles.style.display = 'none';
		}

		this.el.appendChild(this.root);

		if (ui.ariaLive !== false) {
			this.ariaLive = LegacyUtils.createElement('div', 'lp-aria-live');
			this.ariaLive.setAttribute('aria-live', 'polite');
			this.ariaLive.setAttribute('aria-atomic', 'true');
			this.el.appendChild(this.ariaLive);
		}

		this._bindControlEvents();
		this._bindFullscreenEvents();
		this._updatePlayButton(false);
	};

	LegacyUIControls.prototype._createButton = function(className, label, action) {
		var btn = LegacyUtils.createButton('lp-btn ' + className);
		btn.setAttribute('data-lp-action', action);
		btn.setAttribute('aria-label', label);
		btn.innerHTML = label;
		return btn;
	};

	LegacyUIControls.prototype._updatePlaylistControls = function() {
		var list = this.player.playlist();
		var index = this.player.playlistIndex();
		var show = list.length > 1 && this.ui.showPlaylist !== false;

		if (!this.playlistWrap) {
			return;
		}

		this.playlistWrap.style.display = show ? 'inline-block' : 'none';

		if (!show) {
			return;
		}

		this.playlistLabel.innerHTML = (index + 1) + ' / ' + list.length;
		this.btnPrev.disabled = index <= 0;
		this.btnNext.disabled = index >= list.length - 1;
	};

	LegacyUIControls.prototype._bindControlEvents = function() {
		var self = this;

		this._on(this.btnPrev, 'click', function() {
			self.player.prev();
		});

		this._on(this.btnNext, 'click', function() {
			self.player.next();
		});

		this._on(this.btnPlay, 'click', function() {
			if (self.player.paused()) {
				self.player.play();
			} else {
				self.player.pause();
			}
		});

		this._on(this.progressControl, 'change', function() {
			var duration = self.player.duration();
			if (duration > 0) {
				self.player.currentTime((self.progressControl.getValue() / 1000) * duration);
			}
		});

		this._on(this.btnMute, 'click', function() {
			self.player.muted(!self.player.muted());
		});

		this._on(this.volumeControl, 'change', function() {
			self.player.volume(self.volumeControl.getValue() / 100);
			if (self.player.volume() > 0) {
				self.player.muted(false);
			}
		});

		this._on(this.btnFullscreen, 'click', function() {
			self.toggleFullscreen();
		});

		if (this.btnPiP) {
			this._on(this.btnPiP, 'click', function() {
				self.player.pictureInPicture();
			});
		}

		if (this.btnCast) {
			this._on(this.btnCast, 'click', function() {
				self.player.cast();
			});
		}

		this._on(this.btnSubtitles, 'click', function() {
			self.cycleTextTrack();
		});
	};

	LegacyUIControls.prototype._bindFullscreenEvents = function() {
		var self = this;
		var types = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'];
		var i;

		for (i = 0; i < types.length; i++) {
			this._on(document, types[i], function() {
				self._updateFullscreenButton();
			});
		}
	};

	LegacyUIControls.prototype._bindPlayerEvents = function() {
		var self = this;

		this._on(this.el, 'play', function() {
			self._updatePlayButton(true);
		});
		this._on(this.el, 'pause', function() {
			self._updatePlayButton(false);
		});
		this._on(this.el, 'ended', function() {
			self._updatePlayButton(false);
		});
		this._on(this.el, 'timeupdate', function() {
			self._updateProgress();
		});
		this._on(this.el, 'durationchange', function() {
			self._updateProgress();
		});
		this._on(this.el, 'volumechange', function() {
			self._updateVolume();
		});
		this._on(this.el, 'ready', function() {
			self._updateProgress();
			self._updateVolume();
			self._updatePlaylistControls();
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'texttracks', function() {
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'texttrackchange', function() {
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'playlistindex', function() {
			self._updatePlaylistControls();
		});
		this._on(this.el, 'src', function() {
			self._updatePlaylistControls();
			self._updateSubtitlesButton();
		});
	};

	LegacyUIControls.prototype._announce = function(key) {
		if (this.ui.ariaLive === false || !this.ariaLive) {
			return;
		}
		this.ariaLive.innerHTML = this._t(key);
	};

	LegacyUIControls.prototype._updatePlayButton = function(playing) {
		if (playing) {
			this.btnPlay.innerHTML = this._t('pause');
			this.btnPlay.setAttribute('aria-label', this._t('pause'));
			this.btnPlay.setAttribute('aria-pressed', 'true');
			this._announce('ariaPlaying');
		} else {
			this.btnPlay.innerHTML = this._t('play');
			this.btnPlay.setAttribute('aria-label', this._t('play'));
			this.btnPlay.setAttribute('aria-pressed', 'false');
			this._announce('ariaPaused');
		}
	};

	LegacyUIControls.prototype._updateProgress = function() {
		var duration = this.player.duration();
		var current = this.player.currentTime();

		this.timeCurrent.innerHTML = LegacyUtils.formatTime(current);
		this.timeDuration.innerHTML = LegacyUtils.formatTime(duration);

		if (duration > 0) {
			this.progressControl.setValue(Math.round((current / duration) * 1000));
		}
	};

	LegacyUIControls.prototype._updateVolume = function() {
		this.volumeControl.setValue(Math.round(this.player.volume() * 100));
		this.btnMute.innerHTML = this.player.muted() ? this._t('unmute') : this._t('mute');
	};

	LegacyUIControls.prototype.toggleFullscreen = function() {
		LegacyUtils.toggleFullscreen(this.el);
		this._updateFullscreenButton();
	};

	LegacyUIControls.prototype._updateFullscreenButton = function() {
		if (!this.btnFullscreen) {
			return;
		}
		if (LegacyUtils.isFullscreen()) {
			this.btnFullscreen.innerHTML = this._t('exitFullscreen');
			this.btnFullscreen.setAttribute('aria-label', this._t('exitFullscreen'));
		} else {
			this.btnFullscreen.innerHTML = this._t('fullscreen');
			this.btnFullscreen.setAttribute('aria-label', this._t('fullscreen'));
		}
	};

	LegacyUIControls.prototype.cycleTextTrack = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var next;

		if (!tracks.length) {
			return;
		}

		if (current < 0) {
			next = 0;
		} else if (current >= tracks.length - 1) {
			next = -1;
		} else {
			next = current + 1;
		}

		this.player.textTrack(next);
		this._updateSubtitlesButton();
	};

	LegacyUIControls.prototype._updateSubtitlesButton = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var activeLabel;
		var show = tracks.length > 0 && this.ui.showSubtitles !== false;

		if (!this.btnSubtitles) {
			return;
		}

		this.btnSubtitles.style.display = show ? 'inline-block' : 'none';

		if (!show) {
			return;
		}

		if (current < 0) {
			this.btnSubtitles.innerHTML = 'CC';
			this.btnSubtitles.setAttribute('aria-label', this._t('subtitlesActivate'));
			this.btnSubtitles.className = this._buttonClass('lp-btn lp-btn-subtitles', this.btnSubtitles);
		} else {
			activeLabel = tracks[current] ? tracks[current].label : ('Track ' + (current + 1));
			this.btnSubtitles.innerHTML = 'CC: ' + activeLabel;
			this.btnSubtitles.setAttribute('aria-label', this._t('subtitlesOn') + ': ' + activeLabel);
			this.btnSubtitles.className = this._buttonClass('lp-btn lp-btn-subtitles lp-btn-subtitles-on', this.btnSubtitles);
		}
	};

	LegacyUIControls.prototype._buttonClass = function(base, el) {
		if (el && el.className && el.className.indexOf('lp-focused') !== -1) {
			return base + ' lp-focused';
		}
		return base;
	};

	LegacyUIControls.prototype.focusControls = function() {
		if (this.root && this.root.focus) {
			this.root.focus();
		}
	};

	LegacyUIControls.prototype.getFocusableElements = function() {
		var list = [];
		var extra;
		var i;

		if (this.playlistWrap && this.playlistWrap.style.display !== 'none') {
			list.push(this.btnPrev);
			list.push(this.btnNext);
		}
		list.push(this.btnPlay);
		if (this.ui.showProgress !== false) {
			list = list.concat(this.progressControl.getFocusables());
		}
		if (this.ui.showVolume !== false) {
			list.push(this.btnMute);
			list = list.concat(this.volumeControl.getFocusables());
		}
		if (this.ui.showFullscreen !== false) {
			list.push(this.btnFullscreen);
		}
		if (this.btnPiP) {
			list.push(this.btnPiP);
		}
		if (this.btnCast) {
			list.push(this.btnCast);
		}
		if (this.btnSubtitles && this.btnSubtitles.style.display !== 'none') {
			list.push(this.btnSubtitles);
		}

		extra = LegacyUIControls._pageFocusables();
		for (i = extra.length - 1; i >= 0; i--) {
			list.unshift(extra[i]);
		}
		return list;
	};

	LegacyUIControls.prototype._on = function(target, type, listener) {
		if (target && target.onChange && type === 'change') {
			target.onChange(listener);
			this._listeners.push({ target: target, type: type, listener: listener, isSlider: true });
			return;
		}
		LegacyUtils.addEvent(target, type, listener);
		this._listeners.push({ target: target, type: type, listener: listener });
	};

	LegacyUIControls.prototype.destroy = function() {
		var i;
		var item;

		for (i = 0; i < this._listeners.length; i++) {
			item = this._listeners[i];
			LegacyUtils.removeEvent(item.target, item.type, item.listener);
		}

		this._listeners = [];

		if (this.root && this.root.parentNode) {
			this.root.parentNode.removeChild(this.root);
		}

		this.root = null;
	};

	LegacyUIControls._pageFocusables = function() {
		var out = [];
		var ids = ['js-loc', 'js-lan', 'js-nat', 'js-load', 'js-src'];
		var i;
		var el;

		for (i = 0; i < ids.length; i++) {
			el = document.getElementById(ids[i]);
			if (el) {
				out.push(el);
			}
		}
		return out;
	};

	window.LegacyUIControls = LegacyUIControls;
}(window, window.LegacyUtils));

/*! @preserve Legacy Player - panel de ajustes */
(function(window, LegacyUtils, LegacyI18n) {
	'use strict';

	function LegacyUISettings(player, config, controls) {
		this.player = player;
		this.config = config || {};
		this.ui = this.config.ui || {};
		this.controls = controls;
		this.lang = LegacyI18n ? LegacyI18n.resolveLang(this.ui) : 'es';
		this.el = player.el;
		this.panel = null;
		this.btnSettings = null;
		this._listeners = [];
		this._build();
	}

	LegacyUISettings.prototype._t = function(key) {
		if (window.LegacyI18n) {
			return LegacyI18n.t(key, this.lang);
		}
		return key;
	};

	LegacyUISettings.prototype._build = function() {
		var self = this;

		this.btnSettings = LegacyUtils.createButton('lp-btn lp-btn-settings');
		this.btnSettings.setAttribute('data-lp-action', 'settings');
		this.btnSettings.setAttribute('aria-label', this._t('settings'));
		this.btnSettings.innerHTML = '&#9881;';

		this.panel = LegacyUtils.createElement('div', 'lp-settings-panel');
		this.panel.setAttribute('role', 'dialog');
		this.panel.setAttribute('aria-label', this._t('settingsTitle'));
		this.panel.style.display = 'none';

		this.panelTitle = LegacyUtils.createElement('div', 'lp-settings-title');
		this.panelTitle.innerHTML = this._t('settingsTitle');

		this.panelVolumeLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelVolumeLabel.innerHTML = this._t('settingsVolume');
		this.panelVolumeControl = LegacyUtils.createSliderControl({
			className: 'lp-settings-volume',
			min: 0,
			max: 100,
			step: 10,
			value: 100,
			decLabel: '&#8722;',
			incLabel: '+',
			decTitle: this._t('volDown'),
			incTitle: this._t('volUp'),
			formatValue: function(v) {
				return v + '%';
			}
		});

		this.panelSubtitlesLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelSubtitlesLabel.innerHTML = this._t('settingsSubtitles');
		this.panelSubtitles = document.createElement('select');
		this.panelSubtitles.className = 'lp-settings-subtitles';

		this.panelQualityLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelQualityLabel.innerHTML = this._t('settingsQuality');
		this.panelQuality = document.createElement('select');
		this.panelQuality.className = 'lp-settings-quality';

		this.btnClose = LegacyUtils.createButton('lp-btn lp-btn-settings-close');
		this.btnClose.innerHTML = this._t('settingsClose');

		this.panel.appendChild(this.panelTitle);
		this.panel.appendChild(this.panelVolumeLabel);
		this.panel.appendChild(this.panelVolumeControl.root);
		this.panel.appendChild(this.panelSubtitlesLabel);
		this.panel.appendChild(this.panelSubtitles);
		this.panel.appendChild(this.panelQualityLabel);
		this.panel.appendChild(this.panelQuality);
		this.panel.appendChild(this.btnClose);

		if (this.controls && this.controls.root) {
			this.controls.root.appendChild(this.btnSettings);
		}
		this.el.appendChild(this.panel);

		this._on(this.btnSettings, 'click', function() {
			self.toggle();
		});
		this._on(this.btnClose, 'click', function() {
			self.hide();
		});
		this.panelVolumeControl.onChange(function(value) {
			self.player.volume(value / 100);
			if (self.controls && self.controls.volumeControl) {
				self.controls.volumeControl.setValue(value);
			}
		});
		this._on(this.panelSubtitles, 'change', function() {
			self.player.textTrack(parseInt(self.panelSubtitles.value, 10));
		});
		this._on(this.panelQuality, 'change', function() {
			if (self.player.quality) {
				self.player.quality(self.panelQuality.value);
			}
		});
		this._on(this.el, 'ready', function() {
			self.refresh();
		});
		this._on(this.el, 'volumechange', function() {
			self.panelVolumeControl.setValue(Math.round(self.player.volume() * 100));
		});
		this._on(this.el, 'texttracks', function() {
			self._fillSubtitles();
		});
		this._on(this.el, 'texttrackchange', function() {
			self._fillSubtitles();
		});
		this._on(this.el, 'src', function() {
			self._fillQuality();
		});
		this._on(this.el, 'qualitychange', function() {
			self._fillQuality();
		});

		this.refresh();
	};

	LegacyUISettings.prototype.refresh = function() {
		this.panelVolumeControl.setValue(Math.round(this.player.volume() * 100));
		this._fillSubtitles();
		this._fillQuality();
	};

	LegacyUISettings.prototype._fillSubtitles = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var i;
		var show = tracks.length > 0 && this.ui.showSubtitles !== false;

		this.panelSubtitlesLabel.style.display = show ? 'block' : 'none';
		this.panelSubtitles.style.display = show ? 'block' : 'none';

		if (!show) {
			return;
		}

		this.panelSubtitles.innerHTML = '';
		this._addOption(this.panelSubtitles, '-1', this._t('subtitlesOff'));
		for (i = 0; i < tracks.length; i++) {
			this._addOption(this.panelSubtitles, String(i), tracks[i].label);
		}
		this.panelSubtitles.value = String(current);
	};

	LegacyUISettings.prototype._fillQuality = function() {
		var qualities = this.player.qualities ? this.player.qualities() : [{ id: 'auto', label: this._t('qualityAuto') }];
		var current = this.player.quality ? this.player.quality() : 'auto';
		var i;
		var show = qualities.length > 1;

		this.panelQualityLabel.style.display = show ? 'block' : 'none';
		this.panelQuality.style.display = show ? 'block' : 'none';

		if (!show) {
			return;
		}

		this.panelQuality.innerHTML = '';
		for (i = 0; i < qualities.length; i++) {
			this._addOption(this.panelQuality, qualities[i].id, qualities[i].label);
		}
		this.panelQuality.value = current;
	};

	LegacyUISettings.prototype._addOption = function(select, value, label) {
		var opt = document.createElement('option');
		opt.value = value;
		if (opt.textContent !== undefined) {
			opt.textContent = label;
		} else {
			opt.text = label;
		}
		select.appendChild(opt);
	};

	LegacyUISettings.prototype.toggle = function() {
		if (this.panel.style.display === 'none') {
			this.show();
		} else {
			this.hide();
		}
	};

	LegacyUISettings.prototype.show = function() {
		this.refresh();
		this.panel.style.display = 'block';
	};

	LegacyUISettings.prototype.hide = function() {
		this.panel.style.display = 'none';
	};

	LegacyUISettings.prototype._on = function(target, type, listener) {
		LegacyUtils.addEvent(target, type, listener);
		this._listeners.push({ target: target, type: type, listener: listener });
	};

	LegacyUISettings.prototype.destroy = function() {
		var i;
		var item;

		for (i = 0; i < this._listeners.length; i++) {
			item = this._listeners[i];
			LegacyUtils.removeEvent(item.target, item.type, item.listener);
		}
		this._listeners = [];

		if (this.btnSettings && this.btnSettings.parentNode) {
			this.btnSettings.parentNode.removeChild(this.btnSettings);
		}
		if (this.panel && this.panel.parentNode) {
			this.panel.parentNode.removeChild(this.panel);
		}
	};

	window.LegacyUISettings = LegacyUISettings;
}(window, window.LegacyUtils, window.LegacyI18n));

/*! @preserve Legacy Player - teclado y control remoto */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIRemote(player, controls, config) {
		var self = this;

		this.player = player;
		this.controls = controls;
		this.config = config || {};
		this.tvNavigation = !!(this.config.ui && this.config.ui.tvNavigation);
		this.focusIndex = 0;
		this._listener = null;
		this._tvKey = null;
		this._lastKeyTime = 0;
		this._lastKeyCode = 0;
		this._focusTimer = 0;
		this._attach();
		if (this.tvNavigation) {
			this._applyFocus(0);
			this._holdKeyAnchor();
			this._focusTimer = window.setInterval(function() {
				self._holdKeyAnchor();
			}, 400);
		}
	}

	LegacyUIRemote.prototype._resolveTvKey = function() {
		if (this._tvKey) {
			return this._tvKey;
		}
		try {
			if (window.Common && Common.API && Common.API.TVKeyValue) {
				this._tvKey = new Common.API.TVKeyValue();
			}
		} catch (ignore) {}
		return this._tvKey;
	};

	LegacyUIRemote.prototype._isKey = function(code, prop, extras) {
		var tvk = this._resolveTvKey();
		var i;
		if (tvk && typeof tvk[prop] === 'number' && code === tvk[prop]) {
			return true;
		}
		for (i = 0; i < extras.length; i++) {
			if (code === extras[i]) {
				return true;
			}
		}
		return false;
	};

	/* Maple entrega el D-pad al <a> con foco, no a document. No enfocar botones. */
	LegacyUIRemote.prototype._holdKeyAnchor = function() {
		var list;
		var el;
		var tag;
		var anchor = document.getElementById('lp-key-anchor');

		list = this._getFocusables();
		el = list[this.focusIndex];
		tag = el && el.nodeName ? String(el.nodeName).toLowerCase() : '';
		if (tag === 'input' || tag === 'textarea') {
			if (el.focus) {
				el.focus();
			}
			return;
		}
		if (anchor && anchor.focus) {
			anchor.focus();
		}
	};

	LegacyUIRemote.prototype._bindNodeKey = function(node) {
		if (!node) {
			return;
		}
		node.onkeydown = this._listener;
		if (node.setAttribute) {
			node.setAttribute('tabindex', '0');
		}
	};

	LegacyUIRemote.prototype._attach = function() {
		var self = this;
		var anchor;
		var list;
		var i;
		var ids;
		var el;

		this._listener = function(ev) {
			self._handleKey(ev || window.event);
		};

		window.onkeydown = this._listener;
		document.onkeydown = this._listener;
		if (document.documentElement) {
			document.documentElement.onkeydown = this._listener;
		}
		if (document.body) {
			document.body.onkeydown = this._listener;
		}
		LegacyUtils.addEvent(document, 'keydown', this._listener);
		LegacyUtils.addEvent(window, 'keydown', this._listener);

		anchor = document.getElementById('lp-key-anchor');
		if (!anchor && document.body) {
			anchor = document.createElement('a');
			anchor.id = 'lp-key-anchor';
			anchor.href = 'javascript:void(0);';
			anchor.style.position = 'absolute';
			anchor.style.left = '0px';
			anchor.style.top = '0px';
			anchor.style.width = '1px';
			anchor.style.height = '1px';
			document.body.insertBefore(anchor, document.body.firstChild);
		}
		this._bindNodeKey(anchor);
		if (anchor && anchor.focus) {
			anchor.focus();
		}

		if (this.controls && this.controls.root) {
			this._bindNodeKey(this.controls.root);
		}

		ids = ['js-loc', 'js-lan', 'js-nat', 'js-load', 'js-src', 'chrome', 'status', 'url-bar'];
		for (i = 0; i < ids.length; i++) {
			this._bindNodeKey(document.getElementById(ids[i]));
		}

		list = this._getFocusables();
		for (i = 0; i < list.length; i++) {
			el = list[i];
			this._bindNodeKey(el);
		}

		window.LegacyRemoteKeyHandler = this._listener;
	};

	LegacyUIRemote.prototype._handleKey = function(event) {
		var code;
		var handled = true;
		var step = 5;
		var tv = this.tvNavigation;
		var target;
		var tag;
		var now;
		var Debug = window.LegacyDebug;

		if (!event) {
			event = window.event;
		}
		if (!event) {
			return;
		}

		code = event.keyCode || event.which;
		target = event.target || event.srcElement;
		tag = target && target.nodeName ? String(target.nodeName).toLowerCase() : '';
		now = new Date().getTime();

		if (Debug && Debug.log) {
			Debug.log('key', code);
		}

		if (this._lastKeyCode === code && now - this._lastKeyTime < 80) {
			return;
		}
		this._lastKeyTime = now;
		this._lastKeyCode = code;

		if ((tag === 'input' || tag === 'textarea') &&
			!this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204]) &&
			!this._isKey(code, 'KEY_RIGHT', [39, 5, 205]) &&
			!this._isKey(code, 'KEY_UP', [38, 29460, 29459]) &&
			!this._isKey(code, 'KEY_DOWN', [40, 29461]) &&
			!this._isKey(code, 'KEY_ENTER', [13, 29443]) &&
			!this._isKey(code, 'KEY_PANEL_LEFT', [4]) &&
			!this._isKey(code, 'KEY_PANEL_RIGHT', [5]) &&
			!this._isKey(code, 'KEY_PANEL_UP', [29460]) &&
			!this._isKey(code, 'KEY_PANEL_DOWN', [29461]) &&
			!this._isKey(code, 'KEY_PANEL_ENTER', [29443])) {
			return;
		}

		if (this._isKey(code, 'KEY_RED', [108, 403]) && window.LegacyOrsayApp && LegacyOrsayApp.loadLan) {
			LegacyOrsayApp.loadLan();
		} else if (this._isKey(code, 'KEY_GREEN', [20, 404]) && window.LegacyOrsayApp && LegacyOrsayApp.loadNat) {
			LegacyOrsayApp.loadNat();
		} else if (code === 415 || code === 179 || this._isKey(code, 'KEY_PLAY', [71]) || this._isKey(code, 'KEY_PAUSE', [74])) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (code === 413 || code === 178 || this._isKey(code, 'KEY_STOP', [70])) {
			this.player.pause();
		} else if (code === 417 || code === 228 || this._isKey(code, 'KEY_FF', [72])) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 412 || code === 227 || this._isKey(code, 'KEY_RW', [69])) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (code === 447 || code === 33) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - 30));
		} else if (code === 448 || code === 34) {
			this.player.currentTime(this.player.currentTime() + 30);
		} else if (code === 32 || code === 75) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (tv && (this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204]) || this._isKey(code, 'KEY_UP', [38, 29460, 29459]) || this._isKey(code, 'KEY_PANEL_LEFT', [4]) || this._isKey(code, 'KEY_PANEL_UP', [29460]))) {
			this._cycleFocus(true);
		} else if (this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204])) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (tv && (this._isKey(code, 'KEY_RIGHT', [39, 5, 205]) || this._isKey(code, 'KEY_DOWN', [40, 29461]) || this._isKey(code, 'KEY_PANEL_RIGHT', [5]) || this._isKey(code, 'KEY_PANEL_DOWN', [29461]))) {
			this._cycleFocus(false);
		} else if (this._isKey(code, 'KEY_RIGHT', [39, 5, 205])) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (this._isKey(code, 'KEY_ENTER', [13, 29443]) || this._isKey(code, 'KEY_PANEL_ENTER', [29443])) {
			this._activateFocused();
		} else if (this._isKey(code, 'KEY_RETURN', [88, 10009, 461, 27]) || this._isKey(code, 'KEY_PANEL_RETURN', [88])) {
			if (window.LegacyOrsayApp && LegacyOrsayApp.onReturn) {
				LegacyOrsayApp.onReturn();
			} else if (this.controls) {
				this.controls.toggleFullscreen();
			}
		} else if (code === 9 && this.controls) {
			this._cycleFocus(event.shiftKey);
		} else {
			handled = false;
		}

		if (handled && event.preventDefault) {
			event.preventDefault();
		}

		if (tv) {
			this._holdKeyAnchor();
		}
	};

	LegacyUIRemote.prototype._getFocusables = function() {
		if (!this.controls) {
			return [];
		}
		return this.controls.getFocusableElements();
	};

	LegacyUIRemote.prototype._clearFocusClass = function() {
		var list = this._getFocusables();
		var i;
		var el;

		for (i = 0; i < list.length; i++) {
			el = list[i];
			if (el && el.className && el.className.indexOf('lp-focused') !== -1) {
				el.className = el.className.replace(/\s*lp-focused/g, '');
			}
		}
	};

	LegacyUIRemote.prototype._applyFocus = function(index) {
		var list = this._getFocusables();
		var el;
		var tag;

		if (!list.length) {
			return;
		}

		this.focusIndex = ((index % list.length) + list.length) % list.length;
		this._clearFocusClass();
		el = list[this.focusIndex];

		if (!el) {
			return;
		}

		if (!el.className) {
			el.className = '';
		}
		if (el.className.indexOf('lp-focused') === -1) {
			el.className = el.className + ' lp-focused';
		}

		tag = el.nodeName ? String(el.nodeName).toLowerCase() : '';
		if ((tag === 'input' || tag === 'textarea') && el.focus) {
			el.focus();
		} else {
			this._holdKeyAnchor();
		}
	};

	LegacyUIRemote.prototype._cycleFocus = function(reverse) {
		var list = this._getFocusables();
		var next;

		if (!list.length) {
			return;
		}

		if (this.focusIndex >= list.length) {
			this.focusIndex = 0;
		}

		if (reverse) {
			next = (this.focusIndex - 1 + list.length) % list.length;
		} else {
			next = (this.focusIndex + 1) % list.length;
		}

		this._applyFocus(next);
	};

	LegacyUIRemote.prototype._activateFocused = function() {
		var list = this._getFocusables();
		var el;

		if (!list.length) {
			return;
		}

		if (this.focusIndex >= list.length) {
			this.focusIndex = 0;
		}

		el = list[this.focusIndex];

		if (el && el.click) {
			el.click();
		}
	};

	LegacyUIRemote.prototype.handleKey = function(event) {
		this._handleKey(event || window.event);
	};

	LegacyUIRemote.prototype.destroy = function() {
		if (this._focusTimer) {
			window.clearInterval(this._focusTimer);
			this._focusTimer = 0;
		}
		if (this._listener) {
			LegacyUtils.removeEvent(document, 'keydown', this._listener);
			LegacyUtils.removeEvent(window, 'keydown', this._listener);
			if (this.controls && this.controls.root) {
				LegacyUtils.removeEvent(this.controls.root, 'keydown', this._listener);
			}
		}
		this._listener = null;
		if (window.LegacyRemoteKeyHandler) {
			window.LegacyRemoteKeyHandler = null;
		}
	};

	window.LegacyUIRemote = LegacyUIRemote;
}(window, window.LegacyUtils));

/*! @license Legacy Player v1.3.0 MIT License */
(function(window, LegacyUtils, LegacyConfig, LegacyPlatform, LegacyPolyfills, LegacyUIControls, LegacyUIRemote, LegacyOffline, LegacyUISettings) {
	'use strict';

	var TECH_REGISTRY = {};

	function syncTechRegistry() {
		if (window.LegacyNativeTech) {
			TECH_REGISTRY.native = window.LegacyNativeTech;
		}
		if (window.LegacyHlsTech) {
			TECH_REGISTRY.hls = window.LegacyHlsTech;
		}
		if (window.LegacyYouTubeTech) {
			TECH_REGISTRY.youtube = window.LegacyYouTubeTech;
		}
		if (window.LegacyYouTubeCompatTech) {
			TECH_REGISTRY['youtube-compat'] = window.LegacyYouTubeCompatTech;
		}
		if (window.LegacyVimeoTech) {
			TECH_REGISTRY.vimeo = window.LegacyVimeoTech;
		}
		if (window.LegacyDailymotionTech) {
			TECH_REGISTRY.dailymotion = window.LegacyDailymotionTech;
		}
		if (window.LegacyFlashTech) {
			TECH_REGISTRY.flash = window.LegacyFlashTech;
		}
		if (window.LegacyOrsayTech) {
			TECH_REGISTRY.orsay = window.LegacyOrsayTech;
		}
	}

	syncTechRegistry();

	function LegacyPlayer(options) {
		if (!(this instanceof LegacyPlayer)) {
			return new LegacyPlayer(options);
		}

		this.options = options || {};
		this.config = LegacyConfig.resolve(this.options.config || {});
		this.platform = LegacyPlatform ? LegacyPlatform.detect() : null;
		this.el = this._resolveElement(this.options.el);
		this.tech = null;
		this.ui = null;
		this.settings = null;
		this.remote = null;
		this.logoEl = null;
		this.stageEl = null;
		this.noticeEl = null;
		this.ready = false;
		this._readyQueue = [];
		this._activeSourceType = null;
		this._playlist = LegacyUtils.isArray(this.options.playlist) ? this.options.playlist.slice() : [];
		this._playlistIndex = 0;
		this._playlistAutoplay = false;
		this._techListeners = [];
		this._textTracks = this._resolveInitialTextTracks();
		this._activeTextTrack = LegacyUtils.defaultTextTrackIndex(this._textTracks);

		if (!this.el) {
			throw new Error('LegacyPlayer: se requiere un elemento contenedor (el).');
		}

		this._applyThemeClasses();
		this._setupLegacyNotice();
		this._setupLogo();
		this._setupStage();

		if (this.config.ui.customControls !== false && window.LegacyUIControls) {
			this.ui = new LegacyUIControls(this, this.config);
			if (this.config.ui.settingsPanel !== false && LegacyUISettings) {
				this.settings = new LegacyUISettings(this, this.config, this.ui);
			}
			if (this.config.ui.keyboard !== false && LegacyUIRemote) {
				this.remote = new LegacyUIRemote(this, this.ui, this.config);
			}
		}

		if (this.config.offline && this.config.offline.enabled === true && LegacyOffline) {
			LegacyOffline.register(this.config);
		}

		if (this.options.src) {
			this.load(this.options.src);
		} else if (this._playlist.length) {
			this.load(this._playlist[0]);
		}

		this._bindPlaylistEvents();
	}

	LegacyPlayer.bootstrap = function(options, callback) {
		var config = LegacyConfig.resolve((options && options.config) || {});
		var Debug = window.LegacyDebug;

		if (Debug) {
			var ieCompat = LegacyUtils.getIECompatibilityInfo();

			Debug.init(config);
			Debug.log(
				'bootstrap',
				config.profile,
				'motor=' + ieCompat.engineVersion,
				'UA=' + ieCompat.uaVersion,
				'doc=' + ieCompat.documentMode,
				ieCompat.isMismatch ? 'DESAJUSTE UA/motor' : 'UA/motor OK'
			);
			if (LegacyPlatform && LegacyPlatform.formatLabel) {
				Debug.log('deteccion', LegacyPlatform.formatLabel(LegacyPlatform.detect(), config.profile));
			}
			if (ieCompat.isMismatch) {
				Debug.warn('UA y motor IE no coinciden; se usa motor IE' + ieCompat.engineVersion);
			}
			if (LegacyUtils.isDocumentModeTooLow && LegacyUtils.isDocumentModeTooLow()) {
				Debug.warn('modo documento IE' + LegacyUtils.getDocumentMode() + ' demasiado bajo; requiere IE8');
			}
			if (LegacyUtils.getYoutubeIe8Readiness) {
				var ytReady = LegacyUtils.getYoutubeIe8Readiness(config);
				Debug.log(
					'youtube-ie8',
					'flash=' + ytReady.hasFlash,
					'swf=' + ytReady.swfEnabled,
					'swfobject=' + ytReady.hasSwfobject,
					'api=' + ytReady.hasYoutubeApi,
					'docOk=' + ytReady.documentModeOk
				);
			}
			if (config.profile === 'minimal' && LegacyUtils.isIE8OrBelow()) {
				Debug.warn('perfil minimal en IE8: usar ?profile=auto o ?profile=ie8');
			}
		}

		LegacyPolyfills.loadIfNeeded(config, function(err) {
			var player;

			if (err) {
				if (Debug) {
					Debug.error('polyfills', err.message || err);
				}
				if (callback) {
					callback(err);
				}
				return;
			}

			if (Debug) {
				Debug.log('polyfills cargados');
			}

			try {
				player = new LegacyPlayer(options);
			} catch (bootstrapErr) {
				if (Debug) {
					Debug.error('LegacyPlayer ctor', bootstrapErr.message || bootstrapErr);
				}
				if (callback) {
					callback(bootstrapErr);
				}
				return;
			}

			if (callback) {
				callback(null, player);
			}
		});
	};

	/**
	 * Bootstrap cargando opciones desde un JSON externo (configUrl).
	 */
	LegacyPlayer.bootstrapFromConfig = function(options, callback) {
		var configUrl = (options && (options.configUrl || options.configFile)) || null;
		var baseOptions = options || {};

		if (!configUrl) {
			LegacyPlayer.bootstrap(baseOptions, callback);
			return;
		}

		LegacyConfig.loadJson(configUrl, function(err, json) {
			var parsed;
			var merged;

			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}

			parsed = LegacyConfig.parseExternal(json);
			merged = LegacyUtils.extend({}, baseOptions);
			merged.config = LegacyUtils.extend({}, parsed.config, baseOptions.config || {});

			if (parsed.src && !merged.src) {
				merged.src = parsed.src;
			}
			if (parsed.playlist && !merged.playlist) {
				merged.playlist = parsed.playlist;
			}
			if (parsed.textTracks && parsed.textTracks.length && !merged.textTracks) {
				merged.textTracks = parsed.textTracks;
			}

			LegacyPlayer.bootstrap(merged, callback);
		});
	};

	LegacyPlayer.prototype._resolveInitialTextTracks = function() {
		var fromOptions = this.options.textTracks;
		var fromConfig = this.config.subtitles && this.config.subtitles.tracks;

		if (LegacyUtils.isArray(fromOptions) && fromOptions.length) {
			return LegacyUtils.normalizeTextTracks(fromOptions);
		}
		if (LegacyUtils.isArray(fromConfig) && fromConfig.length) {
			return LegacyUtils.normalizeTextTracks(fromConfig);
		}
		return [];
	};

	LegacyPlayer.prototype._bindPlaylistEvents = function() {
		var self = this;
		LegacyUtils.addEvent(this.el, 'ended', function() {
			self._onMediaEnded();
		});
	};

	LegacyPlayer.prototype._shouldAutoplayPlaylist = function() {
		var playlistCfg = this.config.playlist || {};
		if (playlistCfg.playOnAdvance === false) {
			return false;
		}
		return this._playlistAutoplay;
	};

	LegacyPlayer.prototype._clearTechListeners = function() {
		var i;
		var item;

		if (!this.tech || !this._techListeners.length) {
			this._techListeners = [];
			return;
		}

		for (i = 0; i < this._techListeners.length; i++) {
			item = this._techListeners[i];
			this.tech.off(item.type, item.listener);
		}
		this._techListeners = [];
	};

	LegacyPlayer.prototype._schedulePlaylistAutoplay = function() {
		var self = this;

		if (!this._shouldAutoplayPlaylist()) {
			return;
		}

		window.setTimeout(function() {
			if (self.tech && self._shouldAutoplayPlaylist()) {
				self.play();
			}
			self._playlistAutoplay = false;
		}, 0);
	};

	LegacyPlayer.prototype._onMediaEnded = function() {
		if (!this._playlist.length) {
			return;
		}
		if (this.config.playlist && this.config.playlist.autoAdvance === false) {
			return;
		}
		if (this._playlistIndex < this._playlist.length - 1) {
			this._playlistAutoplay = true;
			this.next();
		} else if (this.config.playlist && this.config.playlist.loop) {
			this._playlistAutoplay = true;
			this.playlist(this._playlist, 0);
		}
	};

	LegacyPlayer.prototype._getPlaylistItem = function(index) {
		if (!this._playlist.length) {
			return '';
		}
		return this._playlist[index || this._playlistIndex] || '';
	};

	LegacyPlayer.prototype._applyThemeClasses = function() {
		var platformClass = '';

		this.el.className = (this.el.className ? this.el.className + ' ' : '') + 'legacy-player lp-theme-' + this.config.ui.theme;
		if (this.config.ui.largeControls) {
			this.el.className += ' lp-large-controls';
		}
		if (this.config.ui.customControls !== false) {
			this.el.className += ' lp-has-controls';
		}
		if (this.config.ui.touchFriendly) {
			this.el.className += ' lp-touch-friendly';
		}
		if (this.platform && this.platform.device && this.platform.device !== 'unknown') {
			platformClass = 'lp-device-' + this.platform.device;
			this.el.className += ' ' + platformClass;
		}
		if (this.config.kiosk && this.config.kiosk.enabled) {
			this.el.className += ' lp-kiosk';
			if (this.config.kiosk.loop !== false) {
				if (!this.config.playlist) {
					this.config.playlist = {};
				}
				this.config.playlist.loop = true;
			}
		}
		if (this.config.ui.audioOnly) {
			this.el.className += ' lp-audio-only';
		}
	};

	LegacyPlayer.prototype._setupLegacyNotice = function() {
		var notice;
		var ui = this.config.ui || {};

		if (ui.legacyNotice === false) {
			return;
		}

		notice = LegacyUtils.getLegacyPlaybackNotice(this.config, null, this.config.ui && this.config.ui.lang);
		if (!notice) {
			return;
		}

		this.noticeEl = LegacyUtils.createElement('div', 'lp-legacy-notice');
		this.noticeEl.setAttribute('role', 'alert');
		this.noticeEl.innerHTML = notice;
		this.el.insertBefore(this.noticeEl, this.el.firstChild);
		this.el.className += (this.el.className ? ' ' : '') + 'lp-has-legacy-notice';
	};

	LegacyPlayer.prototype._showRuntimeNotice = function(message) {
		var text = message ? String(message) : '';
		if (!text) {
			return;
		}
		if (!this.noticeEl) {
			this.noticeEl = LegacyUtils.createElement('div', 'lp-legacy-notice');
			this.noticeEl.setAttribute('role', 'alert');
			this.el.insertBefore(this.noticeEl, this.el.firstChild);
			if (this.el.className.indexOf('lp-has-legacy-notice') === -1) {
				this.el.className += (this.el.className ? ' ' : '') + 'lp-has-legacy-notice';
			}
		}
		this.noticeEl.innerHTML = text;
	};

	LegacyPlayer.prototype._setupLogo = function() {
		var logo = this.config.ui && this.config.ui.logo;
		var img;
		var pos;

		if (!logo || !logo.src) {
			return;
		}

		pos = logo.position || 'top-left';
		this.logoEl = document.createElement(logo.url ? 'a' : 'div');
		this.logoEl.className = 'lp-logo lp-logo-' + pos;
		if (logo.url) {
			this.logoEl.href = logo.url;
			this.logoEl.target = logo.target || '_blank';
			this.logoEl.rel = 'noopener noreferrer';
		}
		img = document.createElement('img');
		img.src = logo.src;
		img.alt = logo.alt || '';
		this.logoEl.appendChild(img);
		this.el.appendChild(this.logoEl);
	};

	LegacyPlayer.prototype._setupStage = function() {
		this.stageEl = LegacyUtils.createElement('div', 'lp-stage');
		this.el.appendChild(this.stageEl);
	};

	LegacyPlayer.prototype._getTechContainer = function() {
		return this.stageEl || this.el;
	};

	LegacyPlayer.prototype._resolveElement = function(el) {
		if (typeof el === 'string') {
			if (el.charAt(0) === '#') {
				return document.getElementById(el.substring(1));
			}
			if (document.querySelector) {
				return document.querySelector(el);
			}
			return document.getElementById(el);
		}
		return el;
	};

	LegacyPlayer.prototype._resolveYoutubeTech = function() {
		var Compat = window.LegacyYouTubeCompatTech;
		var Normal = window.LegacyYouTubeTech;

		if (LegacyUtils.shouldUseYoutubeCompat(this.config) && Compat && Compat.isSupported()) {
			return Compat;
		}
		return Normal;
	};

	LegacyPlayer.prototype._getTechScriptUrl = function(sourceType) {
		var memory = this.config.memory || {};
		var scripts = memory.techScripts || {};
		return scripts[sourceType] || null;
	};

	LegacyPlayer.prototype._ensureTechLoaded = function(sourceType, callback) {
		var url;

		syncTechRegistry();

		if (sourceType === 'native' || sourceType === 'unknown') {
			callback(null);
			return;
		}

		if (sourceType === 'youtube' && (TECH_REGISTRY.youtube || TECH_REGISTRY['youtube-compat'])) {
			callback(null);
			return;
		}

		if (TECH_REGISTRY[sourceType]) {
			callback(null);
			return;
		}

		if (!this.config.memory || this.config.memory.splitTechBundles !== true) {
			callback(new Error('Tech no disponible en el bundle: ' + sourceType));
			return;
		}

		url = this._getTechScriptUrl(sourceType);
		if (!url) {
			callback(new Error('No hay script configurado para tech: ' + sourceType));
			return;
		}

		LegacyUtils.loadScript(url, function(err) {
			syncTechRegistry();
			callback(err);
		});
	};

	LegacyPlayer.prototype._isTechEnabled = function(name) {
		var features = this.config.features || {};

		if (name === 'hls' && features.hls === false) {
			return false;
		}
		if (name === 'vimeo' && features.vimeo === false) {
			return false;
		}
		if (name === 'dailymotion' && features.dailymotion === false) {
			return false;
		}
		if (name === 'flash' && !LegacyUtils.isSwfEnabled(this.config)) {
			return false;
		}
		if (name === 'flash' && features.flash === false) {
			return false;
		}
		if (name === 'orsay' && features.orsay === false) {
			return false;
		}
		return true;
	};

	LegacyPlayer.prototype._resolveFlashTech = function(src) {
		var Flash = window.LegacyFlashTech;
		if (!Flash || !Flash.isSupported()) {
			return null;
		}
		if (!Flash.canPlaySrc(src)) {
			return null;
		}
		return Flash;
	};

	LegacyPlayer.prototype._selectTech = function(sourceType, src) {
		var order = this.config.techOrder || ['native', 'hls', 'youtube', 'vimeo'];
		var i;
		var name;
		var Tech;
		var youtubeTech = this._resolveYoutubeTech();
		var flashTech;

		for (i = 0; i < order.length; i++) {
			name = order[i];
			if (sourceType === 'youtube' && name === 'youtube') {
				if (youtubeTech && youtubeTech.isSupported()) {
					return youtubeTech;
				}
			} else if (name === 'orsay' && sourceType === 'native') {
				Tech = TECH_REGISTRY.orsay;
				if (Tech && Tech.isSupported() && this._isTechEnabled('orsay')) {
					return Tech;
				}
			} else if (name === 'flash' && sourceType === 'native') {
				flashTech = this._resolveFlashTech(src);
				if (flashTech && this._isTechEnabled('flash')) {
					return flashTech;
				}
			} else if (name === sourceType) {
				if (!this._isTechEnabled(name)) {
					continue;
				}
				Tech = TECH_REGISTRY[name];
				if (Tech && Tech.isSupported()) {
					return Tech;
				}
			}
		}

		for (i = 0; i < order.length; i++) {
			name = order[i];
			if (name === 'youtube') {
				if (youtubeTech && youtubeTech.isSupported()) {
					return youtubeTech;
				}
			} else if (name === 'flash') {
				flashTech = this._resolveFlashTech(src);
				if (flashTech && this._isTechEnabled('flash')) {
					return flashTech;
				}
			} else {
				if (!this._isTechEnabled(name)) {
					continue;
				}
				Tech = TECH_REGISTRY[name];
				if (Tech && Tech.isSupported()) {
					return Tech;
				}
			}
		}

		return null;
	};

	LegacyPlayer.prototype.load = function(src) {
		var self = this;
		var sourceType = LegacyUtils.detectSourceType(src);
		var Debug = window.LegacyDebug;

		if (Debug) {
			Debug.log('load', sourceType, src);
		}

		this._ensureTechLoaded(sourceType, function(err) {
			if (err) {
				if (Debug) {
					Debug.error('ensureTechLoaded', err.message || err);
				}
				self._emit('error', { message: err.message || String(err) });
				return;
			}
			self._loadWithTech(src, sourceType);
		});

		return this;
	};

	LegacyPlayer.prototype._loadWithTech = function(src, sourceType) {
		try {
			this._loadWithTechInner(src, sourceType);
		} catch (err) {
			if (window.LegacyDebug && LegacyDebug.error) {
				LegacyDebug.error('_loadWithTech', err.message || err);
			}
			this._emit('error', { message: err.message || String(err) });
		}
		return this;
	};

	LegacyPlayer.prototype._loadWithTechInner = function(src, sourceType) {
		var self = this;
		var Tech = this._selectTech(sourceType, src);
		var i;

		if (this._playlist.length) {
			for (i = 0; i < this._playlist.length; i++) {
				if (this._playlist[i] === src) {
					this._playlistIndex = i;
					break;
				}
			}
		}

		this._emit('src', { src: src });

		if (window.LegacyDebug && LegacyDebug.log) {
			LegacyDebug.log(
				'selectTech',
				sourceType,
				Tech === window.LegacyOrsayTech ? 'orsay' : (Tech ? 'other' : 'null')
			);
		}

		if (this.tech && this._activeSourceType === sourceType && this.tech.constructor === Tech) {
			this.tech.setSrc(src);
			this._emit('playlistindex', { index: this._playlistIndex });
			this._schedulePlaylistAutoplay();
			return this;
		}

		if (this.tech) {
			this._clearTechListeners();
			this.tech.destroy();
			this.tech = null;
			this.ready = false;
			this._activeSourceType = null;
		}

		if (this.stageEl) {
			this.stageEl.innerHTML = '';
		}

		if (!Tech) {
			if (LegacyUtils.isIE8OrBelow() && sourceType === 'youtube') {
				this._emit('error', {
					message: LegacyUtils.formatYoutubeSwfError(
						!LegacyUtils.isSwfEnabled(this.config)
							? 'Active ?swf=1 para cargar html5-youtube.compat.'
							: 'Tech YouTube SWF no disponible.'
					)
				});
			} else if (LegacyUtils.isIE8OrBelow() && !LegacyUtils.isSwfEnabled(this.config)) {
				this._emit('error', {
					message: 'IE7/8 sin Flash: active features.swf (o ?swf=1) para YouTube/MP4, o use IE9+ con MP4.'
				});
			} else if (LegacyUtils.isIE8OrBelow() && !LegacyUtils.supportsHtml5Video()) {
				this._emit('error', {
					message: 'IE7/8 requiere Adobe Flash (features.swf) para reproducir video.'
				});
			} else {
				this._emit('error', { message: 'No hay tech compatible para esta fuente.' });
			}
			return this;
		}

		if (window.LegacyDebug && LegacyDebug.log) {
			LegacyDebug.log(
				'tech',
				Tech === window.LegacyOrsayTech ? 'orsay' :
					(Tech === window.LegacyNativeTech ? 'native' :
						(Tech === window.LegacyFlashTech ? 'flash' : 'other'))
			);
		}

		this.tech = new Tech({
			el: this._getTechContainer(),
			src: src,
			config: this.config,
			textTracks: this._textTracks
		});

		this.tech.init(function(error) {
			if (error) {
				self._playlistAutoplay = false;
				if (window.LegacyDebug && LegacyDebug.error) {
					LegacyDebug.error('tech.init', error.message || error);
				}
				if (error.message) {
					self._showRuntimeNotice(error.message);
					self._emit('error', { message: error.message });
				} else {
					self._showRuntimeNotice(String(error));
					self._emit('error', error);
				}
				return;
			}
			self.ready = true;
			self._flushReadyQueue();
			if (self.tech && typeof self.tech.getActiveTextTrack === 'function') {
				self._activeTextTrack = self.tech.getActiveTextTrack();
			}
			self._emit('ready', {});
			self._emit('playlistindex', { index: self._playlistIndex });
			self._schedulePlaylistAutoplay();
		});

		this._activeSourceType = Tech === window.LegacyFlashTech ? 'flash' : sourceType;
		this._proxyTechEvents();

		return this;
	};

	LegacyPlayer.prototype._proxyTechEvents = function() {
		var events = ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'volumechange', 'error', 'canplay', 'src', 'formatunsupported', 'texttrackchange', 'qualitychange'];
		var i;
		var type;
		var self = this;
		var listener;

		if (!this.tech) {
			return;
		}

		this._clearTechListeners();

		for (i = 0; i < events.length; i++) {
			type = events[i];
			listener = (function(eventType) {
				return function(event) {
					if (eventType === 'qualitychange' && event && event.quality) {
						self._quality = event.quality;
					}
					self._emit(eventType, event);
				};
			}(type));
			this._techListeners.push({ type: type, listener: listener });
			this.tech.on(type, listener);
		}
	};

	LegacyPlayer.prototype._emit = function(type, detail) {
		LegacyUtils.dispatchEvent(this.el, type, detail);
	};

	LegacyPlayer.prototype.on = function(type, listener) {
		if (type === 'ready' && this.ready) {
			listener.call(this, {});
			return this;
		}

		if (type === 'ready') {
			this._readyQueue.push(listener);
		}

		LegacyUtils.addEvent(this.el, type, listener);
		return this;
	};

	LegacyPlayer.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.el, type, listener);
		return this;
	};

	LegacyPlayer.prototype._flushReadyQueue = function() {
		var i;
		for (i = 0; i < this._readyQueue.length; i++) {
			this._readyQueue[i].call(this, {});
		}
		this._readyQueue = [];
	};

	LegacyPlayer.prototype.play = function() {
		if (this.tech) {
			this.tech.play();
		}
		return this;
	};

	LegacyPlayer.prototype.pause = function() {
		if (this.tech) {
			this.tech.pause();
		}
		return this;
	};

	LegacyPlayer.prototype.src = function(value) {
		if (arguments.length === 0) {
			return this.tech ? this.tech.getSrc() : '';
		}
		this.load(value);
		return this;
	};

	LegacyPlayer.prototype.currentTime = function(value) {
		if (!this.tech) {
			return arguments.length ? this : 0;
		}
		if (arguments.length === 0) {
			return this.tech.getCurrentTime();
		}
		this.tech.setCurrentTime(value);
		return this;
	};

	LegacyPlayer.prototype.duration = function() {
		return this.tech ? this.tech.getDuration() : 0;
	};

	LegacyPlayer.prototype.volume = function(value) {
		if (!this.tech) {
			return arguments.length ? this : 1;
		}
		if (arguments.length === 0) {
			return this.tech.getVolume();
		}
		this.tech.setVolume(value);
		return this;
	};

	LegacyPlayer.prototype.muted = function(value) {
		if (!this.tech) {
			return arguments.length ? this : false;
		}
		if (arguments.length === 0) {
			return this.tech.isMuted();
		}
		this.tech.setMuted(value);
		return this;
	};

	LegacyPlayer.prototype.paused = function() {
		return this.tech ? this.tech.isPaused() : true;
	};

	LegacyPlayer.prototype.playlist = function(list, index) {
		if (arguments.length === 0) {
			return this._playlist.slice();
		}

		if (LegacyUtils.isArray(list)) {
			this._playlist = list.slice();
		}

		if (typeof index === 'number') {
			this._playlistIndex = index;
		} else {
			this._playlistIndex = 0;
		}

		if (this._playlist.length) {
			this._playlistAutoplay = true;
			this.load(this._playlist[this._playlistIndex]);
		}

		return this;
	};

	LegacyPlayer.prototype.playlistIndex = function() {
		return this._playlistIndex;
	};

	LegacyPlayer.prototype.currentPlaylistItem = function() {
		return this._getPlaylistItem(this._playlistIndex);
	};

	LegacyPlayer.prototype.next = function() {
		if (!this._playlist.length) {
			return this;
		}
		if (this._playlistIndex < this._playlist.length - 1) {
			this._playlistIndex++;
			this._playlistAutoplay = true;
			this.load(this._playlist[this._playlistIndex]);
		}
		return this;
	};

	LegacyPlayer.prototype.prev = function() {
		if (!this._playlist.length) {
			return this;
		}
		if (this._playlistIndex > 0) {
			this._playlistIndex--;
			this._playlistAutoplay = true;
			this.load(this._playlist[this._playlistIndex]);
		}
		return this;
	};

	LegacyPlayer.prototype.textTracks = function(list) {
		if (arguments.length === 0) {
			return this._textTracks.slice();
		}

		this._textTracks = LegacyUtils.normalizeTextTracks(list);

		if (this.tech && typeof this.tech.setTextTracks === 'function') {
			this.tech.setTextTracks(this._textTracks);
		}

		this._emit('texttracks', { tracks: this._textTracks.slice() });
		return this;
	};

	LegacyPlayer.prototype.textTrack = function(index) {
		if (arguments.length === 0) {
			return this._activeTextTrack;
		}

		this._activeTextTrack = typeof index === 'number' ? index : -1;

		if (this.tech && typeof this.tech.setActiveTextTrack === 'function') {
			this.tech.setActiveTextTrack(this._activeTextTrack);
		} else {
			this._emit('texttrackchange', { index: this._activeTextTrack });
		}

		return this;
	};

	LegacyPlayer.prototype.hasTextTracks = function() {
		return this._textTracks.length > 0;
	};

	LegacyPlayer.prototype.qualities = function() {
		if (this.tech && typeof this.tech.getQualities === 'function') {
			return this.tech.getQualities();
		}
		return [{ id: 'auto', label: 'Auto' }];
	};

	LegacyPlayer.prototype.availableQualities = function() {
		return this.qualities();
	};

	LegacyPlayer.prototype.pictureInPicture = function(enable) {
		var features = this.config.features || {};
		var container = this.stageEl || this.el;

		if (features.pip === false) {
			return false;
		}

		if (arguments.length === 0) {
			return LegacyUtils.isInPictureInPicture();
		}

		if (enable === false) {
			return LegacyUtils.exitPictureInPicture();
		}

		if (LegacyUtils.requestPictureInPicture(container)) {
			this._emit('enterpictureinpicture', {});
			return true;
		}
		return false;
	};

	LegacyPlayer.prototype.cast = function() {
		var features = this.config.features || {};
		var self = this;
		var lang = (this.config.ui && this.config.ui.lang) || 'es';
		var I18n = window.LegacyI18n;

		if (!features.cast) {
			this._emit('castunavailable', { reason: 'disabled' });
			return false;
		}

		function startSession() {
			self._emit('castrequest', {});
			LegacyUtils.requestCastSession(function(err, session) {
				if (err) {
					self._emit('castunavailable', {
						reason: 'session-failed',
						error: err.message || String(err)
					});
					return;
				}
				self._castSession = session || null;
				self._emit('castconnected', { session: session });
			});
		}

		if (LegacyUtils.isCastAvailable()) {
			startSession();
			return true;
		}

		LegacyUtils.loadCastSender(function(err) {
			if (err || !LegacyUtils.isCastAvailable()) {
				self._emit('castunavailable', { reason: 'unsupported' });
				if (I18n && self._showRuntimeNotice) {
					self._showRuntimeNotice(I18n.t('castUnavailable', lang));
				}
				return;
			}
			startSession();
		});
		return true;
	};

	LegacyPlayer.prototype.quality = function(value) {
		if (arguments.length === 0) {
			return this._quality || 'auto';
		}
		this._quality = value;
		if (this.tech && typeof this.tech.setQuality === 'function') {
			this.tech.setQuality(value);
		}
		this._emit('qualitychange', { quality: value });
		return this;
	};

	LegacyPlayer.prototype.destroy = function() {
		if (this.settings) {
			this.settings.destroy();
			this.settings = null;
		}
		if (this.remote) {
			this.remote.destroy();
			this.remote = null;
		}
		if (this.ui) {
			this.ui.destroy();
			this.ui = null;
		}
		if (this.tech) {
			this._clearTechListeners();
			this.tech.destroy();
			this.tech = null;
		}
		if (this.logoEl && this.logoEl.parentNode) {
			this.logoEl.parentNode.removeChild(this.logoEl);
		}
		this.logoEl = null;
		this.ready = false;
		this._readyQueue = [];
		this._activeSourceType = null;
		this._playlist = [];
		this._playlistIndex = 0;
		this._textTracks = [];
		this._activeTextTrack = -1;
	};

	LegacyPlayer.registerTech = function(name, Tech) {
		TECH_REGISTRY[name] = Tech;
	};

	LegacyPlayer.syncTechRegistry = syncTechRegistry;

	LegacyPlayer.detectSourceType = LegacyUtils.detectSourceType;
	LegacyPlayer.detectPlatform = LegacyPlatform ? LegacyPlatform.detect : function() { return {}; };
	LegacyPlayer.detectCapabilities = LegacyPlatform && LegacyPlatform.detectCapabilities
		? LegacyPlatform.detectCapabilities
		: function() { return {}; };
	LegacyPlayer.formatPlatformLabel = LegacyPlatform ? LegacyPlatform.formatLabel : function() { return ''; };
	LegacyPlayer.config = LegacyConfig;
	LegacyPlayer.VERSION = '1.3.0';

	window.LegacyPlayer = LegacyPlayer;
}(window, window.LegacyUtils, window.LegacyConfig, window.LegacyPlatform, window.LegacyPolyfills, window.LegacyUIControls, window.LegacyUIRemote, window.LegacyOffline, window.LegacyUISettings));
