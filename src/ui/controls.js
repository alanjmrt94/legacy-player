/*! @preserve Legacy Player - barra de controles */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIControls(player, config) {
		this.player = player;
		this.config = config || {};
		this.ui = this.config.ui || {};
		this.lang = window.LegacyI18n ? LegacyI18n.resolveLang(this.ui) : 'es';
		this.el = player.el;
		this.root = null;
		this._listeners = [];
		this._build();
		this._bindPlayerEvents();
		this._updatePlaylistControls();
	}

	LegacyUIControls.prototype._t = function(key) {
		if (window.LegacyI18n) {
			return LegacyI18n.t(key, this.lang);
		}
		return key;
	};

	LegacyUIControls.prototype._build = function() {
		var ui = this.ui;
		var t = LegacyUtils.bind(this._t, this);

		this.root = LegacyUtils.createElement('div', 'lp-controls');
		this.root.setAttribute('role', 'toolbar');
		this.root.setAttribute('aria-label', t('controls'));

		this.playlistWrap = LegacyUtils.createElement('div', 'lp-playlist-controls');
		this.btnPrev = this._createButton('lp-btn-prev', t('prev'), 'prev');
		this.btnPrev.innerHTML = '&#9664;';
		this.playlistLabel = LegacyUtils.createElement('span', 'lp-playlist-label');
		this.playlistLabel.innerHTML = '';
		this.btnNext = this._createButton('lp-btn-next', t('next'), 'next');
		this.btnNext.innerHTML = '&#9654;';

		this.playlistWrap.appendChild(this.btnPrev);
		this.playlistWrap.appendChild(this.playlistLabel);
		this.playlistWrap.appendChild(this.btnNext);

		this.btnPlay = this._createButton('lp-btn-play', t('play'), 'play');
		this.timeCurrent = LegacyUtils.createElement('span', 'lp-time lp-time-current');
		this.timeCurrent.innerHTML = '0:00';
		this.timeSep = LegacyUtils.createElement('span', 'lp-time-sep');
		this.timeSep.innerHTML = '/';
		this.timeDuration = LegacyUtils.createElement('span', 'lp-time lp-time-duration');
		this.timeDuration.innerHTML = '0:00';

		this.progressControl = LegacyUtils.createSliderControl({
			className: 'lp-progress',
			min: 0,
			max: 1000,
			step: 50,
			value: 0,
			decLabel: '&#9664;',
			incLabel: '&#9654;',
			decTitle: t('seekBack'),
			incTitle: t('seekForward'),
			ariaLabel: t('progress'),
			formatValue: function(v) {
				return Math.round(v / 10) + '%';
			}
		});
		this.progress = this.progressControl.root;

		this.btnMute = this._createButton('lp-btn-mute', t('mute'), 'mute');
		this.volumeControl = LegacyUtils.createSliderControl({
			className: 'lp-volume',
			min: 0,
			max: 100,
			step: 10,
			value: 100,
			decLabel: '&#8722;',
			incLabel: '+',
			decTitle: t('volDown'),
			incTitle: t('volUp'),
			ariaLabel: t('volume'),
			formatValue: function(v) {
				return v + '%';
			}
		});
		this.volume = this.volumeControl.root;

		this.btnFullscreen = this._createButton('lp-btn-fullscreen', t('fullscreen'), 'fullscreen');
		this.btnSubtitles = this._createButton('lp-btn-subtitles', t('subtitles'), 'subtitles');
		this.btnSubtitles.innerHTML = 'CC';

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

		if (ui.showPiP !== false && LegacyUtils.isPictureInPictureSupported && LegacyUtils.isPictureInPictureSupported()) {
			this.btnPiP = this._createButton('lp-btn-pip', t('pip'), 'pip');
			this.btnPiP.innerHTML = 'PiP';
			this.root.appendChild(this.btnPiP);
		}

		if (ui.showCast && LegacyUtils.isCastAvailable && LegacyUtils.isCastAvailable()) {
			this.btnCast = this._createButton('lp-btn-cast', t('cast'), 'cast');
			this.btnCast.innerHTML = 'Cast';
			this.root.appendChild(this.btnCast);
		}

		if (ui.showSubtitles !== false) {
			this.root.appendChild(this.btnSubtitles);
			this.btnSubtitles.style.display = 'none';
		} else {
			this.btnSubtitles.style.display = 'none';
		}

		this.el.appendChild(this.root);

		if (ui.ariaLive !== false) {
			this.ariaLive = LegacyUtils.createElement('div', 'lp-aria-live');
			this.ariaLive.setAttribute('aria-live', 'polite');
			this.ariaLive.setAttribute('aria-atomic', 'true');
			this.el.appendChild(this.ariaLive);
		}

		this._bindControlEvents();
		this._bindFullscreenEvents();
		this._updatePlayButton(false);
	};

	LegacyUIControls.prototype._createButton = function(className, label, action) {
		var btn = LegacyUtils.createButton('lp-btn ' + className);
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

		this._on(this.progressControl, 'change', function() {
			var duration = self.player.duration();
			if (duration > 0) {
				self.player.currentTime((self.progressControl.getValue() / 1000) * duration);
			}
		});

		this._on(this.btnMute, 'click', function() {
			self.player.muted(!self.player.muted());
		});

		this._on(this.volumeControl, 'change', function() {
			self.player.volume(self.volumeControl.getValue() / 100);
			if (self.player.volume() > 0) {
				self.player.muted(false);
			}
		});

		this._on(this.btnFullscreen, 'click', function() {
			self.toggleFullscreen();
		});

		if (this.btnPiP) {
			this._on(this.btnPiP, 'click', function() {
				self.player.pictureInPicture();
			});
		}

		if (this.btnCast) {
			this._on(this.btnCast, 'click', function() {
				self.player.cast();
			});
		}

		this._on(this.btnSubtitles, 'click', function() {
			self.cycleTextTrack();
		});
	};

	LegacyUIControls.prototype._bindFullscreenEvents = function() {
		var self = this;
		var types = ['fullscreenchange', 'webkitfullscreenchange', 'mozfullscreenchange', 'MSFullscreenChange'];
		var i;

		for (i = 0; i < types.length; i++) {
			this._on(document, types[i], function() {
				self._updateFullscreenButton();
			});
		}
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
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'texttracks', function() {
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'texttrackchange', function() {
			self._updateSubtitlesButton();
		});
		this._on(this.el, 'playlistindex', function() {
			self._updatePlaylistControls();
		});
		this._on(this.el, 'src', function() {
			self._updatePlaylistControls();
			self._updateSubtitlesButton();
		});
	};

	LegacyUIControls.prototype._announce = function(key) {
		if (this.ui.ariaLive === false || !this.ariaLive) {
			return;
		}
		this.ariaLive.innerHTML = this._t(key);
	};

	LegacyUIControls.prototype._updatePlayButton = function(playing) {
		if (playing) {
			this.btnPlay.innerHTML = this._t('pause');
			this.btnPlay.setAttribute('aria-label', this._t('pause'));
			this.btnPlay.setAttribute('aria-pressed', 'true');
			this._announce('ariaPlaying');
		} else {
			this.btnPlay.innerHTML = this._t('play');
			this.btnPlay.setAttribute('aria-label', this._t('play'));
			this.btnPlay.setAttribute('aria-pressed', 'false');
			this._announce('ariaPaused');
		}
	};

	LegacyUIControls.prototype._updateProgress = function() {
		var duration = this.player.duration();
		var current = this.player.currentTime();

		this.timeCurrent.innerHTML = LegacyUtils.formatTime(current);
		this.timeDuration.innerHTML = LegacyUtils.formatTime(duration);

		if (duration > 0) {
			this.progressControl.setValue(Math.round((current / duration) * 1000));
		}
	};

	LegacyUIControls.prototype._updateVolume = function() {
		this.volumeControl.setValue(Math.round(this.player.volume() * 100));
		this.btnMute.innerHTML = this.player.muted() ? this._t('unmute') : this._t('mute');
	};

	LegacyUIControls.prototype.toggleFullscreen = function() {
		LegacyUtils.toggleFullscreen(this.el);
		this._updateFullscreenButton();
	};

	LegacyUIControls.prototype._updateFullscreenButton = function() {
		if (!this.btnFullscreen) {
			return;
		}
		if (LegacyUtils.isFullscreen()) {
			this.btnFullscreen.innerHTML = this._t('exitFullscreen');
			this.btnFullscreen.setAttribute('aria-label', this._t('exitFullscreen'));
		} else {
			this.btnFullscreen.innerHTML = this._t('fullscreen');
			this.btnFullscreen.setAttribute('aria-label', this._t('fullscreen'));
		}
	};

	LegacyUIControls.prototype.cycleTextTrack = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var next;

		if (!tracks.length) {
			return;
		}

		if (current < 0) {
			next = 0;
		} else if (current >= tracks.length - 1) {
			next = -1;
		} else {
			next = current + 1;
		}

		this.player.textTrack(next);
		this._updateSubtitlesButton();
	};

	LegacyUIControls.prototype._updateSubtitlesButton = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var activeLabel;
		var show = tracks.length > 0 && this.ui.showSubtitles !== false;

		if (!this.btnSubtitles) {
			return;
		}

		this.btnSubtitles.style.display = show ? 'inline-block' : 'none';

		if (!show) {
			return;
		}

		if (current < 0) {
			this.btnSubtitles.innerHTML = 'CC';
			this.btnSubtitles.setAttribute('aria-label', this._t('subtitlesActivate'));
			this.btnSubtitles.className = this._buttonClass('lp-btn lp-btn-subtitles', this.btnSubtitles);
		} else {
			activeLabel = tracks[current] ? tracks[current].label : ('Track ' + (current + 1));
			this.btnSubtitles.innerHTML = 'CC: ' + activeLabel;
			this.btnSubtitles.setAttribute('aria-label', this._t('subtitlesOn') + ': ' + activeLabel);
			this.btnSubtitles.className = this._buttonClass('lp-btn lp-btn-subtitles lp-btn-subtitles-on', this.btnSubtitles);
		}
	};

	LegacyUIControls.prototype._buttonClass = function(base, el) {
		if (el && el.className && el.className.indexOf('lp-focused') !== -1) {
			return base + ' lp-focused';
		}
		return base;
	};

	LegacyUIControls.prototype.focusControls = function() {
		if (this.root && this.root.focus) {
			this.root.focus();
		}
	};

	LegacyUIControls.prototype.getFocusableElements = function() {
		var list = [];
		var extra;
		var i;

		if (this.playlistWrap && this.playlistWrap.style.display !== 'none') {
			list.push(this.btnPrev);
			list.push(this.btnNext);
		}
		list.push(this.btnPlay);
		if (this.ui.showProgress !== false) {
			list = list.concat(this.progressControl.getFocusables());
		}
		if (this.ui.showVolume !== false) {
			list.push(this.btnMute);
			list = list.concat(this.volumeControl.getFocusables());
		}
		if (this.ui.showFullscreen !== false) {
			list.push(this.btnFullscreen);
		}
		if (this.btnPiP) {
			list.push(this.btnPiP);
		}
		if (this.btnCast) {
			list.push(this.btnCast);
		}
		if (this.btnSubtitles && this.btnSubtitles.style.display !== 'none') {
			list.push(this.btnSubtitles);
		}

		extra = LegacyUIControls._pageFocusables();
		for (i = extra.length - 1; i >= 0; i--) {
			list.unshift(extra[i]);
		}
		return list;
	};

	LegacyUIControls.prototype._on = function(target, type, listener) {
		if (target && target.onChange && type === 'change') {
			target.onChange(listener);
			this._listeners.push({ target: target, type: type, listener: listener, isSlider: true });
			return;
		}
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

	LegacyUIControls._pageFocusables = function() {
		var out = [];
		var ids = ['js-loc', 'js-lan', 'js-nat', 'js-load', 'js-src'];
		var i;
		var el;

		for (i = 0; i < ids.length; i++) {
			el = document.getElementById(ids[i]);
			if (el) {
				out.push(el);
			}
		}
		return out;
	};

	window.LegacyUIControls = LegacyUIControls;
}(window, window.LegacyUtils));
