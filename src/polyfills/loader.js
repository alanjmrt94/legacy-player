/*! @preserve Legacy Player - carga de polyfills por tier (IE8 / Orsay / IE9) */
(function(window, LegacyUtils) {
	'use strict';

	var VENDOR = null;

	function getVendorBase() {
		if (VENDOR) {
			return VENDOR;
		}
		if (LegacyUtils.getPolyfillVendorBase) {
			VENDOR = LegacyUtils.getPolyfillVendorBase();
		} else {
			VENDOR = 'src/polyfills/vendor/';
		}
		return VENDOR;
	}

	function vendorPath(file) {
		return getVendorBase() + file;
	}

	var TIER_FILES = {
		ie8: [
			'console-noop.js',
			'html5shiv-printshiv.min.js',
			'es5-shim.min.js',
			'es5-sham.min.js',
			'json3.min.js'
		],
		orsay: [
			'console-noop.js',
			'html5shiv-printshiv.min.js',
			'es5-shim.min.js',
			'es5-sham.min.js',
			'json3.min.js'
		],
		ie9: ['console-noop.js'],
		ie11: []
	};

	var SWFOBJECT_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/swfobject/2.2/swfobject.min.js';

	function resolveTierFiles(files) {
		var out = [];
		var i;
		for (i = 0; i < files.length; i++) {
			out.push(vendorPath(files[i]));
		}
		return out;
	}

	function getYoutubeCompatScripts() {
		return [
			SWFOBJECT_CDN,
			vendorPath('html5-youtube.js'),
			vendorPath('html5-youtube.compat.js')
		];
	}

	var LegacyPolyfills = {};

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
		if (!tier || !TIER_FILES[tier]) {
			return [];
		}
		return resolveTierFiles(TIER_FILES[tier]);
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
			scripts = scripts.concat(getYoutubeCompatScripts());
		} else if (LegacyPolyfills.needsFlashSupport(config)) {
			scripts.push(SWFOBJECT_CDN);
		}

		if (!scripts.length) {
			if (window.LegacyDebug) {
				window.LegacyDebug.log('polyfills: ninguno requerido', tier);
			}
			if (callback) {
				callback(null);
			}
			return;
		}

		if (window.LegacyDebug) {
			window.LegacyDebug.log('polyfills: cargando', tier, scripts.length + ' scripts');
		}

		LegacyUtils.loadScriptsSequential(scripts, function(err) {
			if (window.LegacyDebug) {
				if (err) {
					window.LegacyDebug.error('polyfills fallo', err.message || err);
				} else {
					window.LegacyDebug.log('polyfills secuencia OK');
				}
			}
			if (callback) {
				callback(err);
			}
		});
	};

	window.LegacyPolyfills = LegacyPolyfills;
}(window, window.LegacyUtils));
