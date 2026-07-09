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
		this._quality = 'auto';
	}

	var YT_QUALITY_ORDER = ['hd2160', 'hd1440', 'hd1080', 'hd720', 'large', 'medium', 'small', 'tiny'];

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
					self._emitQualityChange();
					if (callback) {
						callback(null, self);
					}
				},
				onStateChange: function(event) {
					self._onStateChange(event);
				},
				onPlaybackQualityChange: function(event) {
					self._onQualityChange(event);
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
			this._emitQualityChange();
		}
	};

	YouTubeTech.prototype._onQualityChange = function(event) {
		var quality;

		if (this.ytPlayer && this.ytPlayer.getPlaybackQuality) {
			quality = this.ytPlayer.getPlaybackQuality();
			if (quality) {
				this._quality = quality;
			}
		}
		this._emit('qualitychange', { quality: this._quality, event: event });
	};

	YouTubeTech.prototype._emitQualityChange = function() {
		var quality = this._quality || 'auto';

		if (this.ytPlayer && this.ytPlayer.getPlaybackQuality) {
			quality = this.ytPlayer.getPlaybackQuality() || quality;
			this._quality = quality;
		}
		this._emit('qualitychange', { quality: quality });
	};

	YouTubeTech.prototype._qualityLabel = function(level) {
		var lang = (this.config.ui && this.config.ui.lang) || 'es';

		if (level === 'auto' || level === 'default') {
			if (window.LegacyI18n) {
				return LegacyI18n.t('qualityAuto', lang);
			}
			return 'Auto';
		}

		if (window.LegacyI18n && LegacyI18n.youtubeQualityLabel) {
			return LegacyI18n.youtubeQualityLabel(level, lang);
		}
		return level;
	};

	YouTubeTech.prototype.getQualities = function() {
		var levels = [];
		var available = [];
		var i;
		var level;
		var result = [{ id: 'auto', label: this._qualityLabel('auto') }];

		if (!this.ytPlayer || !this.ytPlayer.getAvailableQualityLevels) {
			return result;
		}

		available = this.ytPlayer.getAvailableQualityLevels() || [];

		for (i = 0; i < YT_QUALITY_ORDER.length; i++) {
			level = YT_QUALITY_ORDER[i];
			if (available.indexOf(level) !== -1) {
				levels.push(level);
			}
		}

		for (i = 0; i < available.length; i++) {
			level = available[i];
			if (levels.indexOf(level) === -1 && level !== 'auto' && level !== 'unknown') {
				levels.push(level);
			}
		}

		for (i = 0; i < levels.length; i++) {
			result.push({ id: levels[i], label: this._qualityLabel(levels[i]) });
		}

		return result;
	};

	YouTubeTech.prototype.setQuality = function(value) {
		var quality = value || 'auto';

		this._quality = quality;

		if (!this.ytPlayer || !this.ytPlayer.setPlaybackQuality) {
			return;
		}

		if (quality === 'auto') {
			this.ytPlayer.setPlaybackQuality('default');
		} else {
			this.ytPlayer.setPlaybackQuality(quality);
		}

		this._emitQualityChange();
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
