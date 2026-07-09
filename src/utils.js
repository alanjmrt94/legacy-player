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
	 * Carga JSON vía XHR (compatible IE8+).
	 */
	LegacyUtils.loadJson = function(url, callback) {
		var xhr = new XMLHttpRequest();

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
					callback(err || new Error('JSON inválido'));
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

	/**
	 * Mensaje de aviso para IE7/8 sin capacidad de reproducción (sin Flash/SWF).
	 * Retorna null si no aplica o si el entorno puede reproducir.
	 */
	LegacyUtils.getLegacyPlaybackNotice = function(config, userAgent) {
		var swfOn;
		var hasFlash;

		if (!LegacyUtils.isIE8OrBelow(userAgent)) {
			return null;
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
			return 'IE7/8 sin Flash/SWF: estos navegadores no tienen video HTML5. Sin Flash no hay forma real de reproducir video (ni YouTube ni MP4). Es una limitacion del navegador, no del player. Active features.swf (?swf=1) o use IE9+.';
		}

		return 'IE7/8: features.swf activo pero no se detecto Adobe Flash Player. Instale Flash o use IE9+ con MP4.';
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
