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
