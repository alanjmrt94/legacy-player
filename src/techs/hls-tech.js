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
