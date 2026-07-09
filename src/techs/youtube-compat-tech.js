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
