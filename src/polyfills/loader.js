/*! @preserve Legacy Player - carga de polyfills IE8 */
(function(window, LegacyUtils) {
	'use strict';

	var IE8_POLYFILLS = [
		'old/player2/src/js/ie8/helpers/html5shiv-printshiv.min.js',
		'old/player2/src/js/ie8/helpers/es5-shim-4.5.15.min.js',
		'old/player2/src/js/ie8/helpers/es5-sham-4.5.15.min.js',
		'old/player2/src/js/ie8/helpers/json3-3.3.2.min.js'
	];

	var IE8_YOUTUBE = [
		'https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js',
		'old/html5-youtube/html5-youtube.js',
		'old/html5-youtube/html5-youtube.compat.js'
	];

	var LegacyPolyfills = {};

	LegacyPolyfills.needsCompatYoutube = function(config) {
		return LegacyUtils.shouldUseYoutubeCompat(config);
	};

	LegacyPolyfills.needsFlashSupport = function(config) {
		return LegacyUtils.isSwfEnabled(config) && LegacyUtils.isIE8OrBelow();
	};

	LegacyPolyfills.loadIfNeeded = function(config, callback) {
		var scripts = [];

		if (LegacyUtils.isIE8OrBelow()) {
			scripts = scripts.concat(IE8_POLYFILLS);
		}

		if (LegacyPolyfills.needsCompatYoutube(config)) {
			scripts = scripts.concat(IE8_YOUTUBE);
		} else if (LegacyPolyfills.needsFlashSupport(config)) {
			scripts.push('https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js');
		}

		if (!scripts.length) {
			if (callback) {
				callback(null);
			}
			return;
		}

		LegacyUtils.loadScriptsSequential(scripts, callback);
	};

	window.LegacyPolyfills = LegacyPolyfills;
}(window, window.LegacyUtils));
