/*! @preserve Legacy Player - panel de ajustes */
(function(window, LegacyUtils, LegacyI18n) {
	'use strict';

	function LegacyUISettings(player, config, controls) {
		this.player = player;
		this.config = config || {};
		this.ui = this.config.ui || {};
		this.controls = controls;
		this.lang = LegacyI18n ? LegacyI18n.resolveLang(this.ui) : 'es';
		this.el = player.el;
		this.panel = null;
		this.btnSettings = null;
		this._listeners = [];
		this._build();
	}

	LegacyUISettings.prototype._t = function(key) {
		if (window.LegacyI18n) {
			return LegacyI18n.t(key, this.lang);
		}
		return key;
	};

	LegacyUISettings.prototype._build = function() {
		var self = this;

		this.btnSettings = LegacyUtils.createButton('lp-btn lp-btn-settings');
		this.btnSettings.setAttribute('data-lp-action', 'settings');
		this.btnSettings.setAttribute('aria-label', this._t('settings'));
		this.btnSettings.innerHTML = '&#9881;';

		this.panel = LegacyUtils.createElement('div', 'lp-settings-panel');
		this.panel.setAttribute('role', 'dialog');
		this.panel.setAttribute('aria-label', this._t('settingsTitle'));
		this.panel.style.display = 'none';

		this.panelTitle = LegacyUtils.createElement('div', 'lp-settings-title');
		this.panelTitle.innerHTML = this._t('settingsTitle');

		this.panelVolumeLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelVolumeLabel.innerHTML = this._t('settingsVolume');
		this.panelVolumeControl = LegacyUtils.createSliderControl({
			className: 'lp-settings-volume',
			min: 0,
			max: 100,
			step: 10,
			value: 100,
			decLabel: '&#8722;',
			incLabel: '+',
			decTitle: this._t('volDown'),
			incTitle: this._t('volUp'),
			formatValue: function(v) {
				return v + '%';
			}
		});

		this.panelSubtitlesLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelSubtitlesLabel.innerHTML = this._t('settingsSubtitles');
		this.panelSubtitles = document.createElement('select');
		this.panelSubtitles.className = 'lp-settings-subtitles';

		this.panelQualityLabel = LegacyUtils.createElement('label', 'lp-settings-label');
		this.panelQualityLabel.innerHTML = this._t('settingsQuality');
		this.panelQuality = document.createElement('select');
		this.panelQuality.className = 'lp-settings-quality';

		this.btnClose = LegacyUtils.createButton('lp-btn lp-btn-settings-close');
		this.btnClose.innerHTML = this._t('settingsClose');

		this.panel.appendChild(this.panelTitle);
		this.panel.appendChild(this.panelVolumeLabel);
		this.panel.appendChild(this.panelVolumeControl.root);
		this.panel.appendChild(this.panelSubtitlesLabel);
		this.panel.appendChild(this.panelSubtitles);
		this.panel.appendChild(this.panelQualityLabel);
		this.panel.appendChild(this.panelQuality);
		this.panel.appendChild(this.btnClose);

		if (this.controls && this.controls.root) {
			this.controls.root.appendChild(this.btnSettings);
		}
		this.el.appendChild(this.panel);

		this._on(this.btnSettings, 'click', function() {
			self.toggle();
		});
		this._on(this.btnClose, 'click', function() {
			self.hide();
		});
		this.panelVolumeControl.onChange(function(value) {
			self.player.volume(value / 100);
			if (self.controls && self.controls.volumeControl) {
				self.controls.volumeControl.setValue(value);
			}
		});
		this._on(this.panelSubtitles, 'change', function() {
			self.player.textTrack(parseInt(self.panelSubtitles.value, 10));
		});
		this._on(this.panelQuality, 'change', function() {
			if (self.player.quality) {
				self.player.quality(self.panelQuality.value);
			}
		});
		this._on(this.el, 'ready', function() {
			self.refresh();
		});
		this._on(this.el, 'volumechange', function() {
			self.panelVolumeControl.setValue(Math.round(self.player.volume() * 100));
		});
		this._on(this.el, 'texttracks', function() {
			self._fillSubtitles();
		});
		this._on(this.el, 'texttrackchange', function() {
			self._fillSubtitles();
		});
		this._on(this.el, 'src', function() {
			self._fillQuality();
		});
		this._on(this.el, 'qualitychange', function() {
			self._fillQuality();
		});

		this.refresh();
	};

	LegacyUISettings.prototype.refresh = function() {
		this.panelVolumeControl.setValue(Math.round(this.player.volume() * 100));
		this._fillSubtitles();
		this._fillQuality();
	};

	LegacyUISettings.prototype._fillSubtitles = function() {
		var tracks = this.player.textTracks();
		var current = this.player.textTrack();
		var i;
		var show = tracks.length > 0 && this.ui.showSubtitles !== false;

		this.panelSubtitlesLabel.style.display = show ? 'block' : 'none';
		this.panelSubtitles.style.display = show ? 'block' : 'none';

		if (!show) {
			return;
		}

		this.panelSubtitles.innerHTML = '';
		this._addOption(this.panelSubtitles, '-1', this._t('subtitlesOff'));
		for (i = 0; i < tracks.length; i++) {
			this._addOption(this.panelSubtitles, String(i), tracks[i].label);
		}
		this.panelSubtitles.value = String(current);
	};

	LegacyUISettings.prototype._fillQuality = function() {
		var qualities = this.player.qualities ? this.player.qualities() : [{ id: 'auto', label: this._t('qualityAuto') }];
		var current = this.player.quality ? this.player.quality() : 'auto';
		var i;
		var show = qualities.length > 1;

		this.panelQualityLabel.style.display = show ? 'block' : 'none';
		this.panelQuality.style.display = show ? 'block' : 'none';

		if (!show) {
			return;
		}

		this.panelQuality.innerHTML = '';
		for (i = 0; i < qualities.length; i++) {
			this._addOption(this.panelQuality, qualities[i].id, qualities[i].label);
		}
		this.panelQuality.value = current;
	};

	LegacyUISettings.prototype._addOption = function(select, value, label) {
		var opt = document.createElement('option');
		opt.value = value;
		if (opt.textContent !== undefined) {
			opt.textContent = label;
		} else {
			opt.text = label;
		}
		select.appendChild(opt);
	};

	LegacyUISettings.prototype.toggle = function() {
		if (this.panel.style.display === 'none') {
			this.show();
		} else {
			this.hide();
		}
	};

	LegacyUISettings.prototype.show = function() {
		this.refresh();
		this.panel.style.display = 'block';
	};

	LegacyUISettings.prototype.hide = function() {
		this.panel.style.display = 'none';
	};

	LegacyUISettings.prototype._on = function(target, type, listener) {
		LegacyUtils.addEvent(target, type, listener);
		this._listeners.push({ target: target, type: type, listener: listener });
	};

	LegacyUISettings.prototype.destroy = function() {
		var i;
		var item;

		for (i = 0; i < this._listeners.length; i++) {
			item = this._listeners[i];
			LegacyUtils.removeEvent(item.target, item.type, item.listener);
		}
		this._listeners = [];

		if (this.btnSettings && this.btnSettings.parentNode) {
			this.btnSettings.parentNode.removeChild(this.btnSettings);
		}
		if (this.panel && this.panel.parentNode) {
			this.panel.parentNode.removeChild(this.panel);
		}
	};

	window.LegacyUISettings = LegacyUISettings;
}(window, window.LegacyUtils, window.LegacyI18n));
