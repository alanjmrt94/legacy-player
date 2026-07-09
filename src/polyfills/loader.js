/*! @preserve Legacy Player - carga de polyfills por tier (IE8 / Orsay / IE9) */
(function(window, LegacyUtils) {
	'use strict';

	var VENDOR = 'src/polyfills/vendor/';

	var TIER_SCRIPTS = {
		ie8: [
			VENDOR + 'console-noop.js',
			VENDOR + 'html5shiv-printshiv.min.js',
			VENDOR + 'es5-shim.min.js',
			VENDOR + 'es5-sham.min.js',
			VENDOR + 'json3.min.js'
		],
		orsay: [
			VENDOR + 'console-noop.js',
			VENDOR + 'html5shiv-printshiv.min.js',
			VENDOR + 'es5-shim.min.js',
			VENDOR + 'es5-sham.min.js',
			VENDOR + 'json3.min.js'
		],
		ie9: [
			VENDOR + 'console-noop.js'
		],
		ie11: []
	};

	var SWFOBJECT_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js';

	var YOUTUBE_COMPAT_SCRIPTS = [
		SWFOBJECT_CDN,
		VENDOR + 'html5-youtube.js',
		VENDOR + 'html5-youtube.compat.js'
	];

	var LegacyPolyfills = {};

	LegacyPolyfills.TIER_SCRIPTS = TIER_SCRIPTS;

	/**
	 * Resuelve el tier de polyfills según perfil y navegador.
	 * @returns {string|null} ie8 | orsay | ie9 | ie11 | null
	 */
	LegacyPolyfills.resolveTier = function(config) {
		var memory = (config && config.memory) || {};
		var profile = config && config.profile;
		var ieVersion;

		if (memory.polyfillTier) {
			return memory.polyfillTier;
		}

		if (profile === 'samsung-orsay') {
			return 'orsay';
		}

		if (LegacyUtils.isIE8OrBelow()) {
			return 'ie8';
		}

		ieVersion = LegacyUtils.getIEVersion();
		if (ieVersion === 9 || ieVersion === 10) {
			return 'ie9';
		}
		if (ieVersion === 11) {
			return 'ie11';
		}

		return null;
	};

	LegacyPolyfills.getTierScripts = function(tier) {
		if (!tier || !TIER_SCRIPTS[tier]) {
			return [];
		}
		return TIER_SCRIPTS[tier].slice();
	};

	LegacyPolyfills.needsCompatYoutube = function(config) {
		return LegacyUtils.shouldUseYoutubeCompat(config);
	};

	LegacyPolyfills.needsFlashSupport = function(config) {
		return LegacyUtils.isSwfEnabled(config) && LegacyUtils.isIE8OrBelow();
	};

	LegacyPolyfills.loadIfNeeded = function(config, callback) {
		var scripts = [];
		var tier = LegacyPolyfills.resolveTier(config);
		var tierScripts = LegacyPolyfills.getTierScripts(tier);
		var i;

		for (i = 0; i < tierScripts.length; i++) {
			scripts.push(tierScripts[i]);
		}

		if (LegacyPolyfills.needsCompatYoutube(config)) {
			scripts = scripts.concat(YOUTUBE_COMPAT_SCRIPTS);
		} else if (LegacyPolyfills.needsFlashSupport(config)) {
			scripts.push(SWFOBJECT_CDN);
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
