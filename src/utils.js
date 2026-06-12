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

	LegacyUtils.isArray = function(value) {
		return Object.prototype.toString.call(value) === '[object Array]';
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
	 * @returns {'youtube'|'vimeo'|'hls'|'native'|'unknown'}
	 */
	LegacyUtils.detectSourceType = function(src) {
		var value = (src || '').toString().trim();
		var youtubePattern = /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/;
		var vimeoPattern = /(?:vimeo\.com\/(?:channels\/[^/]+\/|groups\/[^/]+\/videos\/|video\/|)?|player\.vimeo\.com\/video\/)(\d+)/;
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
		var value = (src || '').toString().trim();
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
		var value = (src || '').toString().trim();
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

	LegacyUtils.isLegacyIE = function() {
		var ua = navigator.userAgent || '';
		var match = ua.match(/MSIE (\d+)/);
		if (match && match[1]) {
			return parseInt(match[1], 10) <= 8;
		}
		return ua.indexOf('Trident/') !== -1 && ua.indexOf('rv:11') === -1;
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
		script.src = src;
		script.onload = function() {
			if (callback) {
				callback(null);
			}
		};
		script.onerror = function() {
			if (callback) {
				callback(new Error('No se pudo cargar: ' + src));
			}
		};
		(document.head || document.getElementsByTagName('head')[0] || document.body).appendChild(script);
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
