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
		if (/Trident\/[\d.]+/.test(ua) && /rv:([\d.]+)/.test(ua)) {
			return parseInt(RegExp.$1, 10);
		}
		return null;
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
		var ieVersion;

		ieVersion = parseMsieVersion(ua);
		if (ieVersion !== null && ieVersion <= 8) {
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

	window.LegacyPlatform = {
		detect: detectPlatform,
		resolveProfile: resolveProfile,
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
		techOrder: ['native', 'hls', 'youtube', 'vimeo'],
		features: {
			hls: true,
			vimeo: true,
			codecCheck: true,
			flash: false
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
		playlist: {
			autoAdvance: true,
			loop: false,
			playOnAdvance: true
		},
		memory: {
			preload: 'none',
			lazyLoadPolyfills: true,
			lazyLoadExternalApis: true,
			maxBufferLength: 30
		},
		offline: {
			enabled: false,
			swUrl: '/sw.js',
			scope: './'
		},
		ui: {
			theme: 'default',
			customControls: true,
			keyboard: true,
			showFullscreen: true,
			showVolume: true,
			showProgress: true,
			showPlaylist: true,
			largeControls: false,
			touchFriendly: false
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
				lazyLoadPolyfills: true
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
			techOrder: ['youtube', 'flash', 'native'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: false,
				flash: true
			},
			flash: {
				swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false
			},
			ui: {
				theme: 'default',
				customControls: true,
				showFullscreen: false,
				largeControls: true
			}
		},
		'samsung-orsay': {
			preload: 'metadata',
			techOrder: ['native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 20
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: false,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false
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
				touchFriendly: false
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
				largeControls: true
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
				largeControls: false,
				touchFriendly: false
			}
		}
	};

	window.LegacyConfig = {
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

			return config;
		},
		profiles: PROFILES
	};
}(window, window.LegacyUtils, window.LegacyPlatform));
/*! @preserve Legacy Player - carga de polyfills IE8 */
(function(window, LegacyUtils) {
	'use strict';

	var IE8_POLYFILLS = [
		'old/player2/src/js/ie8/helpers/html5shiv-printshiv.min.js',
		'old/player2/src/js/ie8/helpers/es5-shim-4.5.15.min.js',
		'old/player2/src/js/ie8/helpers/es5-sham-4.5.15.min.js',
		'old/player2/src/js/ie8/helpers/json3-3.3.2.min.js'
	];

	var IE8_YOUTUBE = [
		'https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js',
		'old/html5-youtube/html5-youtube.js',
		'old/html5-youtube/html5-youtube.compat.js'
	];

	var LegacyPolyfills = {};

	LegacyPolyfills.needsCompatYoutube = function(config) {
		return config && config.profile === 'ie8' && LegacyUtils.isLegacyIE();
	};

	LegacyPolyfills.needsFlashSupport = function(config) {
		return config && config.features && config.features.flash && LegacyUtils.isLegacyIE();
	};

	LegacyPolyfills.loadIfNeeded = function(config, callback) {
		var scripts = [];

		if (LegacyPolyfills.needsCompatYoutube(config)) {
			scripts = scripts.concat(IE8_POLYFILLS, IE8_YOUTUBE);
		} else if (LegacyPolyfills.needsFlashSupport(config)) {
			scripts = scripts.concat(IE8_POLYFILLS);
			scripts.push('https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js');
		}

		if (!scripts.length) {
			if (callback) {
				callback(null);
			}
			return;
		}

		LegacyUtils.loadScriptsSequential(scripts, callback);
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

	NativeTech.prototype.destroy = function() {
		var i;
		var item;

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
	}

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
					if (callback) {
						callback(null, self);
					}
				},
				onStateChange: function(event) {
					self._onStateChange(event);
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
		}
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
		return typeof window.youtube === 'function';
	};

	YouTubeCompatTech.prototype.init = function(callback) {
		var self = this;
		var videoId = LegacyUtils.extractYouTubeId(this.options.src || '');

		if (!YouTubeCompatTech.isSupported()) {
			if (callback) {
				callback(new Error('html5-youtube compat no está cargado'));
			}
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
			self._emit('error', event);
			if (callback) {
				callback(event);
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
			this.player.destroy().catch(function() {});
		}
		this.player = null;
		if (this.iframe && this.iframe.parentNode) {
			this.iframe.parentNode.removeChild(this.iframe);
		}
		this.iframe = null;
	};

	window.LegacyVimeoTech = VimeoTech;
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
		var swUrl = offlineCfg.swUrl || '/sw.js';
		var scope = offlineCfg.scope || './';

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
		}).catch(function(err) {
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
		}).catch(function(err) {
			if (callback) {
				callback(err);
			}
		});
	};

	window.LegacyOffline = LegacyOffline;
}(window, window.LegacyUtils));
/*! @preserve Legacy Player - barra de controles */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIControls(player, config) {
		this.player = player;
		this.config = config || {};
		this.ui = this.config.ui || {};
		this.el = player.el;
		this.root = null;
		this._listeners = [];
		this._build();
		this._bindPlayerEvents();
		this._updatePlaylistControls();
	}

	LegacyUIControls.prototype._build = function() {
		var ui = this.ui;

		this.root = LegacyUtils.createElement('div', 'lp-controls');
		this.root.setAttribute('role', 'toolbar');
		this.root.setAttribute('aria-label', 'Controles de video');

		this.playlistWrap = LegacyUtils.createElement('div', 'lp-playlist-controls');
		this.btnPrev = this._createButton('lp-btn-prev', 'Anterior en lista', 'prev');
		this.btnPrev.innerHTML = '&#9664;';
		this.playlistLabel = LegacyUtils.createElement('span', 'lp-playlist-label');
		this.playlistLabel.innerHTML = '';
		this.btnNext = this._createButton('lp-btn-next', 'Siguiente en lista', 'next');
		this.btnNext.innerHTML = '&#9654;';

		this.playlistWrap.appendChild(this.btnPrev);
		this.playlistWrap.appendChild(this.playlistLabel);
		this.playlistWrap.appendChild(this.btnNext);

		this.btnPlay = this._createButton('lp-btn-play', 'Reproducir', 'play');
		this.timeCurrent = LegacyUtils.createElement('span', 'lp-time lp-time-current');
		this.timeCurrent.innerHTML = '0:00';
		this.timeSep = LegacyUtils.createElement('span', 'lp-time-sep');
		this.timeSep.innerHTML = '/';
		this.timeDuration = LegacyUtils.createElement('span', 'lp-time lp-time-duration');
		this.timeDuration.innerHTML = '0:00';

		this.progress = document.createElement('input');
		this.progress.type = 'range';
		this.progress.className = 'lp-progress';
		this.progress.min = 0;
		this.progress.max = 1000;
		this.progress.value = 0;
		this.progress.setAttribute('aria-label', 'Progreso');

		this.btnMute = this._createButton('lp-btn-mute', 'Silenciar', 'mute');
		this.volume = document.createElement('input');
		this.volume.type = 'range';
		this.volume.className = 'lp-volume';
		this.volume.min = 0;
		this.volume.max = 100;
		this.volume.value = 100;
		this.volume.setAttribute('aria-label', 'Volumen');

		this.btnFullscreen = this._createButton('lp-btn-fullscreen', 'Pantalla completa', 'fullscreen');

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

		this.el.appendChild(this.root);
		this._bindControlEvents();
		this._updatePlayButton(false);
	};

	LegacyUIControls.prototype._createButton = function(className, label, action) {
		var btn = document.createElement('button');
		btn.type = 'button';
		btn.className = 'lp-btn ' + className;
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

		this._on(this.progress, 'change', function() {
			var duration = self.player.duration();
			if (duration > 0) {
				self.player.currentTime((self.progress.value / 1000) * duration);
			}
		});

		this._on(this.btnMute, 'click', function() {
			self.player.muted(!self.player.muted());
		});

		this._on(this.volume, 'change', function() {
			self.player.volume(self.volume.value / 100);
			if (self.player.volume() > 0) {
				self.player.muted(false);
			}
		});

		this._on(this.btnFullscreen, 'click', function() {
			self.toggleFullscreen();
		});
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
		});
		this._on(this.el, 'playlistindex', function() {
			self._updatePlaylistControls();
		});
		this._on(this.el, 'src', function() {
			self._updatePlaylistControls();
		});
	};

	LegacyUIControls.prototype._updatePlayButton = function(playing) {
		if (playing) {
			this.btnPlay.innerHTML = 'Pausa';
			this.btnPlay.setAttribute('aria-label', 'Pausar');
		} else {
			this.btnPlay.innerHTML = 'Play';
			this.btnPlay.setAttribute('aria-label', 'Reproducir');
		}
	};

	LegacyUIControls.prototype._updateProgress = function() {
		var duration = this.player.duration();
		var current = this.player.currentTime();

		this.timeCurrent.innerHTML = LegacyUtils.formatTime(current);
		this.timeDuration.innerHTML = LegacyUtils.formatTime(duration);

		if (duration > 0) {
			this.progress.value = Math.round((current / duration) * 1000);
		}
	};

	LegacyUIControls.prototype._updateVolume = function() {
		this.volume.value = Math.round(this.player.volume() * 100);
		this.btnMute.innerHTML = this.player.muted() ? 'Unmute' : 'Mute';
	};

	LegacyUIControls.prototype.toggleFullscreen = function() {
		var el = this.el;
		var fn = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
		var exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;

		if (!fn) {
			return;
		}

		if (document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement || document.msFullscreenElement) {
			if (exit) {
				exit.call(document);
			}
		} else {
			fn.call(el);
		}
	};

	LegacyUIControls.prototype.focusControls = function() {
		if (this.root && this.root.focus) {
			this.root.focus();
		}
	};

	LegacyUIControls.prototype.getFocusableElements = function() {
		var list = [];
		if (this.playlistWrap && this.playlistWrap.style.display !== 'none') {
			list.push(this.btnPrev);
			list.push(this.btnNext);
		}
		list.push(this.btnPlay);
		if (this.ui.showProgress !== false) {
			list.push(this.progress);
		}
		if (this.ui.showVolume !== false) {
			list.push(this.btnMute);
			list.push(this.volume);
		}
		if (this.ui.showFullscreen !== false) {
			list.push(this.btnFullscreen);
		}
		return list;
	};

	LegacyUIControls.prototype._on = function(target, type, listener) {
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

	window.LegacyUIControls = LegacyUIControls;
}(window, window.LegacyUtils));
/*! @preserve Legacy Player - teclado y control remoto */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIRemote(player, controls, config) {
		this.player = player;
		this.controls = controls;
		this.config = config || {};
		this.focusIndex = 0;
		this._listener = null;
		this._attach();
	}

	LegacyUIRemote.prototype._attach = function() {
		var self = this;

		this._listener = function(event) {
			self._handleKey(event);
		};

		LegacyUtils.addEvent(document, 'keydown', this._listener);

		if (this.controls && this.controls.root) {
			this.controls.root.setAttribute('tabindex', '0');
			LegacyUtils.addEvent(this.controls.root, 'keydown', this._listener);
		}
	};

	LegacyUIRemote.prototype._handleKey = function(event) {
		var code = event.keyCode || event.which;
		var handled = true;
		var step = 5;

		/* Teclas media Android / Tizen / Orsay / navegadores TV */
		if (code === 415 || code === 179) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (code === 413 || code === 178) {
			this.player.pause();
		} else if (code === 417 || code === 228) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 412 || code === 227) {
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
		} else if (code === 37 && event.shiftKey && this.player.playlist().length > 1) {
			this.player.prev();
		} else if (code === 37) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (code === 39 && event.shiftKey && this.player.playlist().length > 1) {
			this.player.next();
		} else if (code === 39) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 38) {
			this.player.volume(Math.min(1, this.player.volume() + 0.05));
		} else if (code === 40) {
			this.player.volume(Math.max(0, this.player.volume() - 0.05));
		} else if (code === 77) {
			this.player.muted(!this.player.muted());
		} else if (code === 70) {
			if (this.controls) {
				this.controls.toggleFullscreen();
			}
		} else if (code === 13) {
			this._activateFocused();
		} else if (code === 27 || code === 10009 || code === 461) {
			if (this.controls) {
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
	};

	LegacyUIRemote.prototype._getFocusables = function() {
		if (!this.controls) {
			return [];
		}
		return this.controls.getFocusableElements();
	};

	LegacyUIRemote.prototype._cycleFocus = function(reverse) {
		var list = this._getFocusables();
		var el;

		if (!list.length) {
			return;
		}

		if (reverse) {
			this.focusIndex = (this.focusIndex - 1 + list.length) % list.length;
		} else {
			this.focusIndex = (this.focusIndex + 1) % list.length;
		}

		el = list[this.focusIndex];
		if (el && el.focus) {
			el.focus();
		}
	};

	LegacyUIRemote.prototype._activateFocused = function() {
		var list = this._getFocusables();
		var el = list[this.focusIndex];

		if (el && el.click) {
			el.click();
		}
	};

	LegacyUIRemote.prototype.destroy = function() {
		if (this._listener) {
			LegacyUtils.removeEvent(document, 'keydown', this._listener);
			if (this.controls && this.controls.root) {
				LegacyUtils.removeEvent(this.controls.root, 'keydown', this._listener);
			}
		}
		this._listener = null;
	};

	window.LegacyUIRemote = LegacyUIRemote;
}(window, window.LegacyUtils));
/*! @license Legacy Player v0.5.0 MIT License */
(function(window, LegacyUtils, LegacyConfig, LegacyPlatform, LegacyPolyfills, LegacyNativeTech, LegacyHlsTech, LegacyYouTubeTech, LegacyYouTubeCompatTech, LegacyVimeoTech, LegacyFlashTech, LegacyUIControls, LegacyUIRemote, LegacyOffline) {
	'use strict';

	var TECH_REGISTRY = {
		native: LegacyNativeTech,
		hls: LegacyHlsTech,
		youtube: LegacyYouTubeTech,
		'youtube-compat': LegacyYouTubeCompatTech,
		vimeo: LegacyVimeoTech,
		flash: LegacyFlashTech
	};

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
		this.remote = null;
		this.stageEl = null;
		this.ready = false;
		this._readyQueue = [];
		this._activeSourceType = null;
		this._playlist = LegacyUtils.isArray(this.options.playlist) ? this.options.playlist.slice() : [];
		this._playlistIndex = 0;
		this._playlistAutoplay = false;
		this._techListeners = [];

		if (!this.el) {
			throw new Error('LegacyPlayer: se requiere un elemento contenedor (el).');
		}

		this._applyThemeClasses();
		this._setupStage();

		if (this.config.ui.customControls !== false) {
			this.ui = new LegacyUIControls(this, this.config);
			if (this.config.ui.keyboard !== false) {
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

		LegacyPolyfills.loadIfNeeded(config, function(err) {
			var player;

			if (err) {
				if (callback) {
					callback(err);
				}
				return;
			}

			player = new LegacyPlayer(options);
			if (callback) {
				callback(null, player);
			}
		});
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
			return document.getElementById(el) || document.querySelector(el);
		}
		return el;
	};

	LegacyPlayer.prototype._resolveYoutubeTech = function() {
		if (this.config.profile === 'ie8' && LegacyYouTubeCompatTech.isSupported()) {
			return LegacyYouTubeCompatTech;
		}
		return LegacyYouTubeTech;
	};

	LegacyPlayer.prototype._isTechEnabled = function(name) {
		var features = this.config.features || {};

		if (name === 'hls' && features.hls === false) {
			return false;
		}
		if (name === 'vimeo' && features.vimeo === false) {
			return false;
		}
		if (name === 'flash' && features.flash === false) {
			return false;
		}
		return true;
	};

	LegacyPlayer.prototype._resolveFlashTech = function(src) {
		if (!LegacyFlashTech || !LegacyFlashTech.isSupported()) {
			return null;
		}
		if (!LegacyFlashTech.canPlaySrc(src)) {
			return null;
		}
		return LegacyFlashTech;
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

		if (this.tech && this._activeSourceType === sourceType && !(sourceType === 'native' && Tech === LegacyFlashTech)) {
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
			this._emit('error', { message: 'No hay tech compatible para esta fuente.' });
			return this;
		}

		this.tech = new Tech({
			el: this._getTechContainer(),
			src: src,
			config: this.config
		});

		this.tech.init(function(error) {
			if (error) {
				self._playlistAutoplay = false;
				self._emit('error', error);
				return;
			}
			self.ready = true;
			self._flushReadyQueue();
			self._emit('ready', {});
			self._emit('playlistindex', { index: self._playlistIndex });
			self._schedulePlaylistAutoplay();
		});

		this._activeSourceType = Tech === LegacyFlashTech ? 'flash' : sourceType;
		this._proxyTechEvents();

		return this;
	};

	LegacyPlayer.prototype._proxyTechEvents = function() {
		var events = ['play', 'pause', 'ended', 'timeupdate', 'durationchange', 'volumechange', 'error', 'canplay', 'src', 'formatunsupported'];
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

	LegacyPlayer.prototype.destroy = function() {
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
		this.ready = false;
		this._readyQueue = [];
		this._activeSourceType = null;
		this._playlist = [];
		this._playlistIndex = 0;
	};

	LegacyPlayer.registerTech = function(name, Tech) {
		TECH_REGISTRY[name] = Tech;
	};

	LegacyPlayer.detectSourceType = LegacyUtils.detectSourceType;
	LegacyPlayer.detectPlatform = LegacyPlatform ? LegacyPlatform.detect : function() { return {}; };
	LegacyPlayer.config = LegacyConfig;
	LegacyPlayer.VERSION = '0.5.0';

	window.LegacyPlayer = LegacyPlayer;
}(window, window.LegacyUtils, window.LegacyConfig, window.LegacyPlatform, window.LegacyPolyfills, window.LegacyNativeTech, window.LegacyHlsTech, window.LegacyYouTubeTech, window.LegacyYouTubeCompatTech, window.LegacyVimeoTech, window.LegacyFlashTech, window.LegacyUIControls, window.LegacyUIRemote, window.LegacyOffline));
