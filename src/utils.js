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
