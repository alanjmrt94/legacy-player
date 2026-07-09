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
		this._trackElements = [];
		this._textTracks = [];
		this._activeTextTrack = -1;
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

		if (this.options.textTracks && this.options.textTracks.length) {
			this.setTextTracks(this.options.textTracks);
		} else if (this.config.subtitles && this.config.subtitles.tracks && this.config.subtitles.tracks.length) {
			this.setTextTracks(this.config.subtitles.tracks);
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

	NativeTech.prototype._removeTextTrackElements = function() {
		var i;
		var trackEl;

		if (!this.video) {
			this._trackElements = [];
			return;
		}

		for (i = 0; i < this._trackElements.length; i++) {
			trackEl = this._trackElements[i];
			if (trackEl.parentNode) {
				trackEl.parentNode.removeChild(trackEl);
			}
		}
		this._trackElements = [];
	};

	NativeTech.prototype.setTextTracks = function(tracks) {
		var self = this;
		var i;
		var meta;
		var trackEl;

		this._textTracks = LegacyUtils.normalizeTextTracks(tracks);
		this._removeTextTrackElements();

		if (!this.video || !this._textTracks.length) {
			this._activeTextTrack = -1;
			return this;
		}

		for (i = 0; i < this._textTracks.length; i++) {
			meta = this._textTracks[i];
			trackEl = document.createElement('track');
			trackEl.setAttribute('kind', meta.kind);
			trackEl.setAttribute('src', meta.src);
			trackEl.setAttribute('srclang', meta.srclang);
			trackEl.setAttribute('label', meta.label);
			if (meta['default']) {
				trackEl.setAttribute('default', 'default');
			}
			this.video.appendChild(trackEl);
			this._trackElements.push(trackEl);
		}

		this._activeTextTrack = LegacyUtils.defaultTextTrackIndex(this._textTracks);
		window.setTimeout(function() {
			self._applyActiveTextTrack();
		}, 0);

		return this;
	};

	NativeTech.prototype._applyActiveTextTrack = function() {
		var i;
		var textTrack;

		if (!this.video || !this.video.textTracks) {
			return;
		}

		for (i = 0; i < this.video.textTracks.length; i++) {
			textTrack = this.video.textTracks[i];
			if (this._activeTextTrack === i) {
				textTrack.mode = 'showing';
			} else {
				textTrack.mode = 'hidden';
			}
		}
	};

	NativeTech.prototype.getTextTracks = function() {
		return this._textTracks.slice();
	};

	NativeTech.prototype.getActiveTextTrack = function() {
		return this._activeTextTrack;
	};

	NativeTech.prototype.setActiveTextTrack = function(index) {
		this._activeTextTrack = typeof index === 'number' ? index : -1;
		this._applyActiveTextTrack();
		this._emit('texttrackchange', { index: this._activeTextTrack });
		return this;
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

	NativeTech.prototype.getQualities = function() {
		return [{ id: 'auto', label: 'Auto' }];
	};

	NativeTech.prototype.destroy = function() {
		var i;
		var item;

		this._removeTextTrackElements();
		this._textTracks = [];
		this._activeTextTrack = -1;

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
