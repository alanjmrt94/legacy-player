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
