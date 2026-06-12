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
