/*! @preserve Legacy Player - registro de Service Worker (modo offline) */
(function(window, LegacyUtils) {
	'use strict';

	var LegacyOffline = {};

	LegacyOffline.isSupported = function() {
		if (window.LegacyUtils && LegacyUtils.isIE8OrBelow()) {
			return false;
		}
		return !!(navigator.serviceWorker && navigator.serviceWorker.register);
	};

	LegacyOffline.canRegister = function() {
		var loc = window.location;
		if (!LegacyOffline.isSupported()) {
			return false;
		}
		return loc.protocol === 'https:' || loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
	};

	LegacyOffline.register = function(config, callback) {
		var offlineCfg = (config && config.offline) || {};
		var swUrl = offlineCfg.swUrl || '/site/sw.js';
		var scope = offlineCfg.scope || '/site/';

		if (offlineCfg.enabled === false) {
			if (callback) {
				callback(null, false);
			}
			return;
		}

		if (!LegacyOffline.canRegister()) {
			if (callback) {
				callback(null, false);
			}
			return;
		}

		navigator.serviceWorker.register(swUrl, { scope: scope }).then(function(registration) {
			if (callback) {
				callback(null, registration);
			}
		})['catch'](function(err) {
			if (callback) {
				callback(err, null);
			}
		});
	};

	LegacyOffline.unregister = function(callback) {
		if (!LegacyOffline.isSupported() || !navigator.serviceWorker.getRegistration) {
			if (callback) {
				callback(null);
			}
			return;
		}

		navigator.serviceWorker.getRegistration().then(function(registration) {
			if (registration) {
				return registration.unregister();
			}
			return false;
		}).then(function() {
			if (callback) {
				callback(null);
			}
		})['catch'](function(err) {
			if (window.LegacyDebug && LegacyDebug.isEnabled && LegacyDebug.isEnabled()) {
				LegacyDebug.warn('unregister SW', err.message || err);
			}
			if (callback) {
				callback(null);
			}
		});
	};

	window.LegacyOffline = LegacyOffline;
}(window, window.LegacyUtils));
