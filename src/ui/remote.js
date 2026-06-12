/*! @preserve Legacy Player - teclado y control remoto */
(function(window, LegacyUtils) {
	'use strict';

	function LegacyUIRemote(player, controls, config) {
		this.player = player;
		this.controls = controls;
		this.config = config || {};
		this.focusIndex = 0;
		this._listener = null;
		this._attach();
	}

	LegacyUIRemote.prototype._attach = function() {
		var self = this;

		this._listener = function(event) {
			self._handleKey(event);
		};

		LegacyUtils.addEvent(document, 'keydown', this._listener);

		if (this.controls && this.controls.root) {
			this.controls.root.setAttribute('tabindex', '0');
			LegacyUtils.addEvent(this.controls.root, 'keydown', this._listener);
		}
	};

	LegacyUIRemote.prototype._handleKey = function(event) {
		var code = event.keyCode || event.which;
		var handled = true;
		var step = 5;

		/* Teclas media Android / Tizen / Orsay / navegadores TV */
		if (code === 415 || code === 179) {
			if (this.player.paused()) {
				this.player.play();
			} else {
				this.player.pause();
			}
		} else if (code === 413 || code === 178) {
			this.player.pause();
		} else if (code === 417 || code === 228) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 412 || code === 227) {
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
		} else if (code === 37 && event.shiftKey && this.player.playlist().length > 1) {
			this.player.prev();
		} else if (code === 37) {
			this.player.currentTime(Math.max(0, this.player.currentTime() - step));
		} else if (code === 39 && event.shiftKey && this.player.playlist().length > 1) {
			this.player.next();
		} else if (code === 39) {
			this.player.currentTime(this.player.currentTime() + step);
		} else if (code === 38) {
			this.player.volume(Math.min(1, this.player.volume() + 0.05));
		} else if (code === 40) {
			this.player.volume(Math.max(0, this.player.volume() - 0.05));
		} else if (code === 77) {
			this.player.muted(!this.player.muted());
		} else if (code === 70) {
			if (this.controls) {
				this.controls.toggleFullscreen();
			}
		} else if (code === 13) {
			this._activateFocused();
		} else if (code === 27 || code === 10009 || code === 461) {
			if (this.controls) {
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
	};

	LegacyUIRemote.prototype._getFocusables = function() {
		if (!this.controls) {
			return [];
		}
		return this.controls.getFocusableElements();
	};

	LegacyUIRemote.prototype._cycleFocus = function(reverse) {
		var list = this._getFocusables();
		var el;

		if (!list.length) {
			return;
		}

		if (reverse) {
			this.focusIndex = (this.focusIndex - 1 + list.length) % list.length;
		} else {
			this.focusIndex = (this.focusIndex + 1) % list.length;
		}

		el = list[this.focusIndex];
		if (el && el.focus) {
			el.focus();
		}
	};

	LegacyUIRemote.prototype._activateFocused = function() {
		var list = this._getFocusables();
		var el = list[this.focusIndex];

		if (el && el.click) {
			el.click();
		}
	};

	LegacyUIRemote.prototype.destroy = function() {
		if (this._listener) {
			LegacyUtils.removeEvent(document, 'keydown', this._listener);
			if (this.controls && this.controls.root) {
				LegacyUtils.removeEvent(this.controls.root, 'keydown', this._listener);
			}
		}
		this._listener = null;
	};

	window.LegacyUIRemote = LegacyUIRemote;
}(window, window.LegacyUtils));
