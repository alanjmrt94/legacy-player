/*! @preserve Legacy Player - tech plugin Samsung Orsay (SEF / INFOLINK-PLAYER) */
(function(window, LegacyUtils) {
	'use strict';

	var EVENT_STREAM_INFO_READY = 9;
	var EVENT_RENDERING_START = 7;
	var EVENT_RENDERING_COMPLETE = 8;
	var EVENT_CURRENT_TIME = 13;
	var EVENT_BUFFERING_COMPLETE = 12;
	var EVENT_STREAM_NOT_FOUND = 3;
	var EVENT_CONNECTION_FAILED = 1;
	var EVENT_RENDER_ERROR = 6;

	function OrsayTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.hostEl = null;
		this.plugin = null;
		this._mode = '';
		this._src = '';
		this._playing = false;
		this._started = false;
		this._currentTime = 0;
		this._duration = 0;
		this._volume = 1;
	}

	function debugLog(a, b, c, d) {
		if (!window.LegacyDebug || !LegacyDebug.log) {
			return;
		}
		if (typeof d !== 'undefined') {
			LegacyDebug.log(a, b, c, d);
		} else if (typeof c !== 'undefined') {
			LegacyDebug.log(a, b, c);
		} else if (typeof b !== 'undefined') {
			LegacyDebug.log(a, b);
		} else {
			LegacyDebug.log(a);
		}
	}

	function hasCallable(obj, name) {
		var typeName;

		if (!obj) {
			return false;
		}
		try {
			typeName = typeof obj[name];
		} catch (err) {
			return false;
		}
		return typeName === 'function' || typeName === 'object' || typeName === 'unknown';
	}

	OrsayTech.isSupported = function() {
		var ua = (window.navigator && navigator.userAgent) ? navigator.userAgent : '';

		if (/Maple|SmartHub|SMART-TV|Samsung/i.test(ua)) {
			return true;
		}
		if (window.Common && Common.API && Common.API.Widget) {
			return true;
		}
		return false;
	};

	OrsayTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	OrsayTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	OrsayTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	OrsayTech.prototype._displaySize = function() {
		var width = parseInt(this.config.width, 10) || 1280;
		var height = parseInt(this.config.height, 10) || 720;
		var controls = 120;

		if (height > controls + 80) {
			height = height - controls;
		}
		return { width: width, height: height };
	};

	OrsayTech.prototype._httpBase = function() {
		var orsay = this.config.orsay || {};
		var base = orsay.httpBase || 'http://10.0.2.2:3080/';
		if (base.charAt(base.length - 1) !== '/') {
			base = base + '/';
		}
		return base;
	};

	OrsayTech.prototype._urlCandidates = function(src) {
		var list = [];
		var abs = this._absoluteUrl(src);
		var relative = String(src || '').replace(/^\.\//, '');
		var path;

		if (/^https?:/i.test(src)) {
			list.push(src);
			if (window.LegacyOrsayLanSrc && src.indexOf('10.0.2.2') !== -1) {
				list.push(window.LegacyOrsayLanSrc);
			}
			return list;
		}

		list.push(this._httpBase() + relative.replace(/^\//, ''));

		if (/^file:/i.test(abs)) {
			path = abs.replace(/^file:\/\//, '');
			list.push(path);
			list.push(abs);
		} else if (abs) {
			list.push(abs);
		}

		return list;
	};

	OrsayTech.prototype._absoluteUrl = function(src) {
		var base;
		var href;

		if (!src) {
			return '';
		}
		if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(src)) {
			return src;
		}
		href = window.location && window.location.href ? window.location.href : '';
		base = href.replace(/[#?].*$/, '').replace(/[^\/]+$/, '');
		return base + String(src).replace(/^\.\//, '');
	};

	OrsayTech.prototype._call = function(method, a, b, c, d) {
		var plugin = this.plugin;
		var argc = arguments.length;

		if (!plugin) {
			return;
		}
		try {
			if (this._mode === 'sef' && hasCallable(plugin, 'Execute')) {
				if (argc >= 5) {
					return plugin.Execute(method, a, b, c, d);
				}
				if (argc >= 4) {
					return plugin.Execute(method, a, b, c);
				}
				if (argc >= 3) {
					return plugin.Execute(method, a, b);
				}
				if (argc >= 2) {
					return plugin.Execute(method, a);
				}
				return plugin.Execute(method);
			}
			if (hasCallable(plugin, method)) {
				if (argc >= 5) {
					return plugin[method](a, b, c, d);
				}
				if (argc >= 4) {
					return plugin[method](a, b, c);
				}
				if (argc >= 3) {
					return plugin[method](a, b);
				}
				if (argc >= 2) {
					return plugin[method](a);
				}
				return plugin[method]();
			}
		} catch (err) {
			debugLog('orsay plugin', method, err.message || err);
		}
	};

	OrsayTech.prototype._onPluginEvent = function(eventType, param1, param2) {
		var type = parseInt(eventType, 10);
		var size;

		debugLog('orsay event', type, param1, param2);

		if (String(param1) === 'E0003' || type === -50000) {
			debugLog('orsay EMP error E0003 (stream/codec/EMP)');
			this._playing = false;
			this._emit('error', { message: 'Orsay E0003 src=' + this._src });
			return;
		}

		if (type === EVENT_STREAM_INFO_READY) {
			size = this._displaySize();
			this._call('SetDisplayArea', 0, 0, size.width, size.height);
			if (!this._started) {
				this._call('StartPlayback');
				this._started = true;
				this._playing = true;
				this._emit('play', {});
			}
			this._emit('ready', {});
			this._emit('canplay', {});
		} else if (type === EVENT_RENDERING_START || type === EVENT_BUFFERING_COMPLETE) {
			this._playing = true;
			this._emit('play', {});
			this._emit('canplay', {});
		} else if (type === EVENT_CURRENT_TIME) {
			this._currentTime = parseInt(param1, 10) / 1000;
			if (isNaN(this._currentTime)) {
				this._currentTime = 0;
			}
			this._emit('timeupdate', {});
		} else if (type === EVENT_RENDERING_COMPLETE) {
			this._playing = false;
			this._emit('ended', {});
		} else if (type === EVENT_STREAM_NOT_FOUND || type === EVENT_CONNECTION_FAILED || type === EVENT_RENDER_ERROR) {
			this._playing = false;
			this._emit('error', { message: 'Plugin Orsay error ' + type + ' src=' + this._src });
		}
	};

	OrsayTech.prototype._bindNamedCallback = function(propName, eventType) {
		var globalName = 'LegacyOrsay_' + propName;

		window[globalName] = function(param1, param2) {
			if (window._legacyOrsayTechInstance) {
				window._legacyOrsayTechInstance._onPluginEvent(eventType, param1, param2);
			}
		};

		if (!this.plugin) {
			return;
		}
		try {
			this.plugin[propName] = globalName;
		} catch (ignore) {}
	};

	OrsayTech.prototype._bindPluginEvents = function() {
		window._legacyOrsayTechInstance = this;
		window.LegacyOrsayPluginEvent = function(eventType, param1, param2) {
			if (window._legacyOrsayTechInstance) {
				window._legacyOrsayTechInstance._onPluginEvent(eventType, param1, param2);
			}
		};

		if (!this.plugin) {
			return;
		}

		try {
			this.plugin.OnEvent = 'LegacyOrsayPluginEvent';
		} catch (asString) {
			this.plugin.OnEvent = window.LegacyOrsayPluginEvent;
		}

		this._bindNamedCallback('OnStreamInfoReady', EVENT_STREAM_INFO_READY);
		this._bindNamedCallback('OnBufferingComplete', EVENT_BUFFERING_COMPLETE);
		this._bindNamedCallback('OnRenderingStart', EVENT_RENDERING_START);
		this._bindNamedCallback('OnRenderingComplete', EVENT_RENDERING_COMPLETE);
		this._bindNamedCallback('OnCurrentPlayTime', EVENT_CURRENT_TIME);
		this._bindNamedCallback('OnConnectionFailed', EVENT_CONNECTION_FAILED);
		this._bindNamedCallback('OnStreamNotFound', EVENT_STREAM_NOT_FOUND);
		this._bindNamedCallback('OnRenderError', EVENT_RENDER_ERROR);
		this._bindNamedCallback('OnNetworkDisconnected', 4);
	};

	OrsayTech.prototype._embedObject = function(classId, objectId) {
		var html;

		html = '<object id="' + objectId + '" classid="' + classId + '" border="0"' +
			' style="position:absolute;left:0px;top:0px;width:0px;height:0px;"></object>';
		this.hostEl.innerHTML = html;
		return document.getElementById(objectId);
	};

	OrsayTech.prototype._attachPlugin = function() {
		var sef;
		var player;
		var versions = ['1.113', '1.010', '1.000'];
		var i;

		sef = this._embedObject('clsid:SAMSUNG-INFOLINK-SEF', 'lp-orsay-sef');
		if (sef && hasCallable(sef, 'Open')) {
			for (i = 0; i < versions.length; i++) {
				try {
					this.plugin = sef;
					this._mode = 'sef';
					this._bindPluginEvents();
					sef.Open('Player', versions[i], 'Player');
					debugLog('orsay plugin SEF', versions[i]);
					return true;
				} catch (openErr) {
					debugLog('orsay SEF Open', versions[i], openErr.message || openErr);
					this.plugin = null;
					this._mode = '';
				}
			}
		}

		player = this._embedObject('clsid:SAMSUNG-INFOLINK-PLAYER', 'lp-orsay-player');
		if (player && (hasCallable(player, 'InitPlayer') || hasCallable(player, 'StartPlayback'))) {
			this.plugin = player;
			this._mode = 'player';
			this._bindPluginEvents();
			debugLog('orsay plugin PLAYER');
			return true;
		}

		debugLog('orsay plugin objetos', sef ? 'sef-dom' : 'sef-null', player ? 'player-dom' : 'player-null');
		this.plugin = null;
		this._mode = '';
		return false;
	};

	OrsayTech.prototype.init = function(callback) {
		var self = this;

		this.hostEl = LegacyUtils.createElement('div', 'lp-orsay-host');
		this.hostEl.style.position = 'relative';
		this.hostEl.style.width = (this._displaySize().width) + 'px';
		this.hostEl.style.height = (this._displaySize().height) + 'px';
		this.hostEl.style.backgroundColor = 'transparent';
		this.elContainer.appendChild(this.hostEl);

		if (!this._attachPlugin()) {
			debugLog('orsay plugin no disponible');
			if (callback) {
				callback(new Error('Plugin Samsung Player/SEF no disponible'));
			}
			return;
		}

		this._bindPluginEvents();

		if (this.options.src) {
			this.setSrc(this.options.src);
		}

		if (callback) {
			callback(null, self);
		}
	};

	OrsayTech.prototype._applyDisplayArea = function() {
		this._call('SetDisplayArea', 0, 0, 1280, 720);
	};

	OrsayTech.prototype._ensureHtml5Fallback = function(src) {
		var video;

		if (this._mode === 'sef' || this._mode === 'player') {
			return;
		}
		if (!src || !/^https?:/i.test(src)) {
			return;
		}

		debugLog('orsay html5 fallback', src);

		if (this._html5 && this._html5.parentNode) {
			this._html5.parentNode.removeChild(this._html5);
		}

		video = document.createElement('video');
		video.className = 'lp-native-video';
		video.setAttribute('width', '960');
		video.setAttribute('height', '480');
		video.setAttribute('autoplay', 'autoplay');
		video.style.position = 'absolute';
		video.style.left = '0px';
		video.style.top = '90px';
		video.style.width = '960px';
		video.style.height = '480px';
		video.style.backgroundColor = '#012';
		video.src = src;
		this.hostEl.appendChild(video);
		this._html5 = video;

		try {
			video.load();
			if (video.play) {
				video.play();
			}
		} catch (playErr) {
			debugLog('orsay html5 play', playErr.message || playErr);
		}

		LegacyUtils.addEvent(video, 'playing', function() {
			debugLog('orsay html5 playing');
		});
		LegacyUtils.addEvent(video, 'error', function() {
			var code = video.error ? video.error.code : 0;
			debugLog('orsay html5 error', code);
			if (window.LegacyOrsayLanSrc && String(video.src).indexOf('10.0.2.2') !== -1) {
				debugLog('orsay html5 try LAN', window.LegacyOrsayLanSrc);
				video.src = window.LegacyOrsayLanSrc;
				try {
					video.load();
					if (video.play) {
						video.play();
					}
				} catch (ignoreLan) {}
			}
		});
	};

	OrsayTech.prototype.setSrc = function(src) {
		var urls = this._urlCandidates(src);
		var i;
		var url;
		var ret;
		var playRet;
		var xhr;

		this._started = false;
		this._playing = false;
		this._currentTime = 0;

		for (i = 0; i < urls.length; i++) {
			url = urls[i];
			this._src = url;
			this._call('Stop');
			debugLog('orsay InitPlayer', url);
			ret = this._call('InitPlayer', url);
			debugLog('orsay InitPlayer ret', ret);
			if (ret !== -1) {
				break;
			}
		}

		try {
			if (window.XMLHttpRequest && /^https?:/i.test(this._src)) {
				xhr = new XMLHttpRequest();
				xhr.onreadystatechange = function() {
					if (xhr.readyState === 4) {
						debugLog('orsay http probe', xhr.status, (xhr.responseText && xhr.responseText.length) || 0);
					}
				};
				xhr.ontimeout = function() {
					debugLog('orsay http probe timeout');
				};
				xhr.onerror = function() {
					debugLog('orsay http probe error');
				};
				try {
					xhr.timeout = 5000;
				} catch (ignoreTimeout) {}
				xhr.open('HEAD', this._src, true);
				xhr.send();
			}
		} catch (probeErr) {
			debugLog('orsay http probe fail', probeErr.message || probeErr);
		}

		this._applyDisplayArea();
		playRet = this._call('StartPlayback', 0);
		debugLog('orsay StartPlayback ret', playRet);
		this._started = true;
		this._playing = true;
		this._emit('play', {});
		this._ensureHtml5Fallback(this._src);

		this._emit('src', { src: this._src });
	};

	OrsayTech.prototype.getSrc = function() {
		return this._src;
	};

	OrsayTech.prototype.play = function() {
		if (this._started) {
			this._call('Resume');
		} else {
			this._call('StartPlayback');
			this._started = true;
		}
		this._playing = true;
		this._emit('play', {});
	};

	OrsayTech.prototype.pause = function() {
		this._call('Pause');
		this._playing = false;
		this._emit('pause', {});
	};

	OrsayTech.prototype.getCurrentTime = function() {
		return this._currentTime || 0;
	};

	OrsayTech.prototype.setCurrentTime = function(time) {
		var diff = (time || 0) - this._currentTime;
		if (diff > 1) {
			this._call('JumpForward', Math.floor(diff));
		} else if (diff < -1) {
			this._call('JumpBackward', Math.floor(-diff));
		}
	};

	OrsayTech.prototype.getDuration = function() {
		var value;
		try {
			value = parseInt(this._call('GetDuration'), 10);
			if (!isNaN(value) && value > 0) {
				this._duration = value > 10000 ? value / 1000 : value;
			}
		} catch (ignore) {}
		return this._duration || 0;
	};

	OrsayTech.prototype.getVolume = function() {
		return this._volume;
	};

	OrsayTech.prototype.setVolume = function(value) {
		this._volume = value;
		this._call('SetVolume', Math.round((value || 0) * 100));
		this._emit('volumechange', {});
	};

	OrsayTech.prototype.isMuted = function() {
		return this._volume === 0;
	};

	OrsayTech.prototype.setMuted = function(muted) {
		this.setVolume(muted ? 0 : (this._volume || 1));
	};

	OrsayTech.prototype.isPaused = function() {
		return !this._playing;
	};

	OrsayTech.prototype.getQualities = function() {
		return [{ id: 'auto', label: 'Auto' }];
	};

	OrsayTech.prototype.setTextTracks = function() {
		return this;
	};

	OrsayTech.prototype.getTextTracks = function() {
		return [];
	};

	OrsayTech.prototype.getActiveTextTrack = function() {
		return -1;
	};

	OrsayTech.prototype.setActiveTextTrack = function() {
		return this;
	};

	OrsayTech.prototype.destroy = function() {
		try {
			this._call('Stop');
			if (this._mode === 'sef' && this.plugin && hasCallable(this.plugin, 'Close')) {
				this.plugin.Close();
			}
		} catch (ignore) {}
		if (window._legacyOrsayTechInstance === this) {
			window._legacyOrsayTechInstance = null;
		}
		this.plugin = null;
		this._html5 = null;
		if (this.hostEl && this.hostEl.parentNode) {
			this.hostEl.parentNode.removeChild(this.hostEl);
		}
		this.hostEl = null;
	};

	window.LegacyOrsayTech = OrsayTech;
}(window, window.LegacyUtils));
