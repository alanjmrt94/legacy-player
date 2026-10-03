/*! @preserve Legacy Player - teclado y control remoto */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIRemote(player, controls, config) {
		var self = this;

		this.player = player;
		this.controls = controls;
		this.config = config || {};
		this.tvNavigation = !!(this.config.ui && this.config.ui.tvNavigation);
		this.focusIndex = 0;
		this._listener = null;
		this._tvKey = null;
		this._lastKeyTime = 0;
		this._lastKeyCode = 0;
		this._focusTimer = 0;
		this._attach();
		if (this.tvNavigation) {
			this._applyFocus(0);
			this._holdKeyAnchor();
			this._focusTimer = window.setInterval(function() {
				self._holdKeyAnchor();
			}, 400);
		}
	}

	LegacyUIRemote.prototype._resolveTvKey = function() {
		if (this._tvKey) {
			return this._tvKey;
		}
		try {
			if (window.Common && Common.API && Common.API.TVKeyValue) {
				this._tvKey = new Common.API.TVKeyValue();
			}
		} catch (ignore) {}
		return this._tvKey;
	};

	LegacyUIRemote.prototype._isKey = function(code, prop, extras) {
		var tvk = this._resolveTvKey();
		var i;
		if (tvk && typeof tvk[prop] === 'number' && code === tvk[prop]) {
			return true;
		}
		for (i = 0; i < extras.length; i++) {
			if (code === extras[i]) {
				return true;
			}
		}
		return false;
	};

	/* Maple entrega el D-pad al <a> con foco, no a document. No enfocar botones. */
	LegacyUIRemote.prototype._holdKeyAnchor = function() {
		var list;
		var el;
		var tag;
		var anchor = document.getElementById('lp-key-anchor');

		list = this._getFocusables();
		el = list[this.focusIndex];
		tag = el && el.nodeName ? String(el.nodeName).toLowerCase() : '';
		if (tag === 'input' || tag === 'textarea') {
			if (el.focus) {
				el.focus();
			}
			return;
		}
		if (anchor && anchor.focus) {
			anchor.focus();
		}
	};

	LegacyUIRemote.prototype._bindNodeKey = function(node) {
		if (!node) {
			return;
		}
		node.onkeydown = this._listener;
		if (node.setAttribute) {
			node.setAttribute('tabindex', '0');
		}
	};

	LegacyUIRemote.prototype._attach = function() {
		var self = this;
		var anchor;
		var list;
		var i;
		var ids;
		var el;

		this._listener = function(ev) {
			self._handleKey(ev || window.event);
		};

		window.onkeydown = this._listener;
		document.onkeydown = this._listener;
		if (document.documentElement) {
			document.documentElement.onkeydown = this._listener;
		}
		if (document.body) {
			document.body.onkeydown = this._listener;
		}
		LegacyUtils.addEvent(document, 'keydown', this._listener);
		LegacyUtils.addEvent(window, 'keydown', this._listener);

		anchor = document.getElementById('lp-key-anchor');
		if (!anchor && document.body) {
			anchor = document.createElement('a');
			anchor.id = 'lp-key-anchor';
			anchor.href = 'javascript:void(0);';
			anchor.style.position = 'absolute';
			anchor.style.left = '0px';
			anchor.style.top = '0px';
			anchor.style.width = '1px';
			anchor.style.height = '1px';
			document.body.insertBefore(anchor, document.body.firstChild);
		}
		this._bindNodeKey(anchor);
		if (anchor && anchor.focus) {
			anchor.focus();
		}

		if (this.controls && this.controls.root) {
			this._bindNodeKey(this.controls.root);
		}

		ids = ['js-loc', 'js-lan', 'js-nat', 'js-load', 'js-src', 'chrome', 'status', 'url-bar'];
		for (i = 0; i < ids.length; i++) {
			this._bindNodeKey(document.getElementById(ids[i]));
		}

		list = this._getFocusables();
		for (i = 0; i < list.length; i++) {
			el = list[i];
			this._bindNodeKey(el);
		}

		window.LegacyRemoteKeyHandler = this._listener;
	};

	LegacyUIRemote.prototype._handleKey = function(event) {
		var code;
		var handled = true;
		var step = 5;
		var tv = this.tvNavigation;
		var target;
		var tag;
		var now;
		var Debug = window.LegacyDebug;

		if (!event) {
			event = window.event;
		}
		if (!event) {
			return;
		}

		code = event.keyCode || event.which;
		target = event.target || event.srcElement;
		tag = target && target.nodeName ? String(target.nodeName).toLowerCase() : '';
		now = new Date().getTime();

		if (Debug && Debug.log) {
			Debug.log('key', code);
		}

		if (this._lastKeyCode === code && now - this._lastKeyTime < 80) {
			return;
		}
		this._lastKeyTime = now;
		this._lastKeyCode = code;

		if ((tag === 'input' || tag === 'textarea') &&
			!this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204]) &&
			!this._isKey(code, 'KEY_RIGHT', [39, 5, 205]) &&
			!this._isKey(code, 'KEY_UP', [38, 29460, 29459]) &&
			!this._isKey(code, 'KEY_DOWN', [40, 29461]) &&
			!this._isKey(code, 'KEY_ENTER', [13, 29443]) &&
			!this._isKey(code, 'KEY_PANEL_LEFT', [4]) &&
			!this._isKey(code, 'KEY_PANEL_RIGHT', [5]) &&
			!this._isKey(code, 'KEY_PANEL_UP', [29460]) &&
			!this._isKey(code, 'KEY_PANEL_DOWN', [29461]) &&
			!this._isKey(code, 'KEY_PANEL_ENTER', [29443])) {
			return;
		}

		if (this._isKey(code, 'KEY_RED', [108, 403]) && window.LegacyOrsayApp && LegacyOrsayApp.loadLan) {
			LegacyOrsayApp.loadLan();
		} else if (this._isKey(code, 'KEY_GREEN', [20, 404]) && window.LegacyOrsayApp && LegacyOrsayApp.loadNat) {
			LegacyOrsayApp.loadNat();
		} else if (code === 415 || code === 179 || this._isKey(code, 'KEY_PLAY', [71]) || this._isKey(code, 'KEY_PAUSE', [74])) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (code === 413 || code === 178 || this._isKey(code, 'KEY_STOP', [70])) {
			this.player.pause();
		} else if (code === 417 || code === 228 || this._isKey(code, 'KEY_FF', [72])) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 412 || code === 227 || this._isKey(code, 'KEY_RW', [69])) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (code === 447 || code === 33) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - 30));
		} else if (code === 448 || code === 34) {
			this.player.currentTime(this.player.currentTime() + 30);
		} else if (code === 32 || code === 75) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (tv && (this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204]) || this._isKey(code, 'KEY_UP', [38, 29460, 29459]) || this._isKey(code, 'KEY_PANEL_LEFT', [4]) || this._isKey(code, 'KEY_PANEL_UP', [29460]))) {
			this._cycleFocus(true);
		} else if (this._isKey(code, 'KEY_LEFT', [37, 4, 271, 204])) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (tv && (this._isKey(code, 'KEY_RIGHT', [39, 5, 205]) || this._isKey(code, 'KEY_DOWN', [40, 29461]) || this._isKey(code, 'KEY_PANEL_RIGHT', [5]) || this._isKey(code, 'KEY_PANEL_DOWN', [29461]))) {
			this._cycleFocus(false);
		} else if (this._isKey(code, 'KEY_RIGHT', [39, 5, 205])) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (this._isKey(code, 'KEY_ENTER', [13, 29443]) || this._isKey(code, 'KEY_PANEL_ENTER', [29443])) {
			this._activateFocused();
		} else if (this._isKey(code, 'KEY_RETURN', [88, 10009, 461, 27]) || this._isKey(code, 'KEY_PANEL_RETURN', [88])) {
			if (window.LegacyOrsayApp && LegacyOrsayApp.onReturn) {
				LegacyOrsayApp.onReturn();
			} else if (this.controls) {
				this.controls.toggleFullscreen();
			}
		} else if (code === 9 && this.controls) {
			this._cycleFocus(event.shiftKey);
		} else {
			handled = false;
		}

		if (handled && event.preventDefault) {
			event.preventDefault();
		}

		if (tv) {
			this._holdKeyAnchor();
		}
	};

	LegacyUIRemote.prototype._getFocusables = function() {
		if (!this.controls) {
			return [];
		}
		return this.controls.getFocusableElements();
	};

	LegacyUIRemote.prototype._clearFocusClass = function() {
		var list = this._getFocusables();
		var i;
		var el;

		for (i = 0; i < list.length; i++) {
			el = list[i];
			if (el && el.className && el.className.indexOf('lp-focused') !== -1) {
				el.className = el.className.replace(/\s*lp-focused/g, '');
			}
		}
	};

	LegacyUIRemote.prototype._applyFocus = function(index) {
		var list = this._getFocusables();
		var el;
		var tag;

		if (!list.length) {
			return;
		}

		this.focusIndex = ((index % list.length) + list.length) % list.length;
		this._clearFocusClass();
		el = list[this.focusIndex];

		if (!el) {
			return;
		}

		if (!el.className) {
			el.className = '';
		}
		if (el.className.indexOf('lp-focused') === -1) {
			el.className = el.className + ' lp-focused';
		}

		tag = el.nodeName ? String(el.nodeName).toLowerCase() : '';
		if ((tag === 'input' || tag === 'textarea') && el.focus) {
			el.focus();
		} else {
			this._holdKeyAnchor();
		}
	};

	LegacyUIRemote.prototype._cycleFocus = function(reverse) {
		var list = this._getFocusables();
		var next;

		if (!list.length) {
			return;
		}

		if (this.focusIndex >= list.length) {
			this.focusIndex = 0;
		}

		if (reverse) {
			next = (this.focusIndex - 1 + list.length) % list.length;
		} else {
			next = (this.focusIndex + 1) % list.length;
		}

		this._applyFocus(next);
	};

	LegacyUIRemote.prototype._activateFocused = function() {
		var list = this._getFocusables();
		var el;

		if (!list.length) {
			return;
		}

		if (this.focusIndex >= list.length) {
			this.focusIndex = 0;
		}

		el = list[this.focusIndex];

		if (el && el.click) {
			el.click();
		}
	};

	LegacyUIRemote.prototype.handleKey = function(event) {
		this._handleKey(event || window.event);
	};

	LegacyUIRemote.prototype.destroy = function() {
		if (this._focusTimer) {
			window.clearInterval(this._focusTimer);
			this._focusTimer = 0;
		}
		if (this._listener) {
			LegacyUtils.removeEvent(document, 'keydown', this._listener);
			LegacyUtils.removeEvent(window, 'keydown', this._listener);
			if (this.controls && this.controls.root) {
				LegacyUtils.removeEvent(this.controls.root, 'keydown', this._listener);
			}
		}
		this._listener = null;
		if (window.LegacyRemoteKeyHandler) {
			window.LegacyRemoteKeyHandler = null;
		}
	};

	window.LegacyUIRemote = LegacyUIRemote;
}(window, window.LegacyUtils));
