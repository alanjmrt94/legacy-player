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
