/*! @preserve Legacy Player - tech Flash para IE7/8 (video local MP4) */
(function(window, LegacyUtils) {
	'use strict';

	function FlashTech(options) {
		this.options = options || {};
		this.config = this.options.config || {};
		this.elContainer = this.options.el;
		this.eventTarget = document.createElement('span');
		this.hostEl = null;
		this.objectEl = null;
		this._src = '';
		this._playing = false;
		this._id = 'lp-flash-' + (new Date().getTime());
	}

	FlashTech.isSupported = function() {
		return LegacyUtils.hasFlashPlugin();
	};

	FlashTech.canPlaySrc = function(src) {
		var value = (src || '').toString().toLowerCase();
		if (!value) {
			return false;
		}
		if (/^blob:|^file:/.test(value)) {
			return true;
		}
		return /\.mp4(\?|#|$)/i.test(value) || /\.flv(\?|#|$)/i.test(value);
	};

	FlashTech.prototype._getFlashConfig = function() {
		return LegacyUtils.extend({
			swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf',
			width: 640,
			height: 360,
			wmode: 'opaque',
			allowScriptAccess: 'always'
		}, this.config.flash || {});
	};

	FlashTech.prototype._buildFlashVars = function(src) {
		var escaped = (src || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"');
		return 'config={clip:{url:"' + escaped + '",autoPlay:false,provider:"http"}}';
	};

	FlashTech.prototype.init = function(callback) {
		var self = this;
		var flashCfg = this._getFlashConfig();

		this.hostEl = LegacyUtils.createElement('div', 'lp-flash-host');
		this.hostEl.id = this._id;
		this.hostEl.style.width = '100%';
		this.hostEl.style.minHeight = (flashCfg.height || 360) + 'px';
		this.elContainer.appendChild(this.hostEl);

		if (this.options.src) {
			this.setSrc(this.options.src);
		}

		if (callback) {
			callback(null, self);
		}
	};

	FlashTech.prototype._embed = function(src) {
		var flashCfg = this._getFlashConfig();
		var width = this.config.width || flashCfg.width || 640;
		var height = this.config.height || flashCfg.height || 360;
		var flashvars = this._buildFlashVars(src);
		var html = '';

		if (this.hostEl) {
			this.hostEl.innerHTML = '';
		}

		if (window.swfobject && swfobject.embedSWF) {
			swfobject.embedSWF(
				flashCfg.swfUrl,
				this._id,
				width,
				height,
				'9.0.0',
				flashCfg.expressInstallSwfUrl || false,
				{ flashvars: flashvars },
				{
					allowScriptAccess: flashCfg.allowScriptAccess || 'always',
					wmode: flashCfg.wmode || 'opaque',
					allowfullscreen: 'true'
				},
				{ id: this._id + '-obj', name: this._id + '-obj' }
			);
			this.objectEl = document.getElementById(this._id + '-obj') || document.getElementById(this._id);
			return;
		}

		html += '<object classid="clsid:D27CDB6E-AE6D-11cf-96B8-444553540000" width="' + width + '" height="' + height + '" id="' + this._id + '-obj">';
		html += '<param name="movie" value="' + flashCfg.swfUrl + '">';
		html += '<param name="flashvars" value="' + flashvars + '">';
		html += '<param name="allowScriptAccess" value="' + (flashCfg.allowScriptAccess || 'always') + '">';
		html += '<param name="wmode" value="' + (flashCfg.wmode || 'opaque') + '">';
		html += '<param name="allowFullScreen" value="true">';
		html += '<embed src="' + flashCfg.swfUrl + '" flashvars="' + flashvars + '" type="application/x-shockwave-flash" width="' + width + '" height="' + height + '" allowScriptAccess="' + (flashCfg.allowScriptAccess || 'always') + '" wmode="' + (flashCfg.wmode || 'opaque') + '" allowfullscreen="true"></embed>';
		html += '</object>';

		if (this.hostEl) {
			this.hostEl.innerHTML = html;
			this.objectEl = this.hostEl.getElementsByTagName('object')[0] || this.hostEl.getElementsByTagName('embed')[0];
		}
	};

	FlashTech.prototype._callFlash = function(method) {
		var obj = this.objectEl;
		var fn;

		if (!obj) {
			return false;
		}

		try {
			if (obj[method]) {
				obj[method]();
				return true;
			}
			fn = obj[method];
			if (typeof fn === 'function') {
				fn.call(obj);
				return true;
			}
		} catch (e) {
			return false;
		}

		return false;
	};

	FlashTech.prototype._emit = function(type, event) {
		LegacyUtils.dispatchEvent(this.eventTarget, type, event);
	};

	FlashTech.prototype.on = function(type, listener) {
		LegacyUtils.addEvent(this.eventTarget, type, listener);
		return this;
	};

	FlashTech.prototype.off = function(type, listener) {
		LegacyUtils.removeEvent(this.eventTarget, type, listener);
		return this;
	};

	FlashTech.prototype.play = function() {
		if (!this._callFlash('play')) {
			if (this._src) {
				this._embed(this._src.replace(/autoPlay:false/, 'autoPlay:true'));
			}
		}
		this._playing = true;
		this._emit('play', {});
	};

	FlashTech.prototype.pause = function() {
		this._callFlash('pause');
		this._playing = false;
		this._emit('pause', {});
	};

	FlashTech.prototype.setSrc = function(src) {
		this._src = src;
		this._playing = false;
		this._embed(src);
		this._emit('src', { src: src });
	};

	FlashTech.prototype.getSrc = function() {
		return this._src;
	};

	FlashTech.prototype.getCurrentTime = function() {
		return 0;
	};

	FlashTech.prototype.setCurrentTime = function() {
		/* Flowplayer 3 vía ExternalInterface no expuesto de forma uniforme en IE8 */
	};

	FlashTech.prototype.getDuration = function() {
		return 0;
	};

	FlashTech.prototype.getVolume = function() {
		return 1;
	};

	FlashTech.prototype.setVolume = function() {
	};

	FlashTech.prototype.isMuted = function() {
		return false;
	};

	FlashTech.prototype.setMuted = function() {
	};

	FlashTech.prototype.isPaused = function() {
		return !this._playing;
	};

	FlashTech.prototype.destroy = function() {
		if (this.hostEl && this.hostEl.parentNode) {
			this.hostEl.parentNode.removeChild(this.hostEl);
		}
		this.hostEl = null;
		this.objectEl = null;
	};

	window.LegacyFlashTech = FlashTech;
}(window, window.LegacyUtils));
