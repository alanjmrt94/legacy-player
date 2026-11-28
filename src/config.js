/*! @preserve Legacy Player - configuración por defecto */
(function(window, LegacyUtils, LegacyPlatform) {
	'use strict';

	var BASE_CONFIG = {
		profile: 'minimal',
		preload: 'none',
		controls: true,
		autoplay: false,
		volume: 1,
		muted: false,
		width: 640,
		height: 360,
		techOrder: ['native', 'hls', 'youtube', 'vimeo', 'dailymotion'],
		features: {
			hls: true,
			vimeo: true,
			dailymotion: true,
			codecCheck: true,
			swf: false,
			flash: false,
			orsay: false,
			cast: false,
			pip: true
		},
		kiosk: {
			enabled: false,
			loop: true,
			hideCursor: true
		},
		flash: {
			swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf',
			wmode: 'opaque',
			allowScriptAccess: 'always'
		},
		hls: {
			scriptUrl: 'https://cdn.jsdelivr.net/npm/hls.js@1.5.7/dist/hls.min.js',
			maxBufferLength: 30
		},
		youtube: {
			privacyEnhanced: false,
			firefoxNativeControls: true
		},
		dailymotion: {
			apiScript: 'https://api.dmcdn.net/all.js'
		},
		playlist: {
			autoAdvance: true,
			loop: false,
			playOnAdvance: true
		},
		subtitles: {
			enabled: true,
			tracks: []
		},
		memory: {
			preload: 'none',
			lazyLoadPolyfills: true,
			lazyLoadExternalApis: true,
			splitTechBundles: false,
			techScripts: {
				hls: 'dist/techs/hls.js',
				youtube: 'dist/techs/youtube.js',
				vimeo: 'dist/techs/vimeo.js',
				dailymotion: 'dist/techs/dailymotion.js',
				flash: 'dist/techs/flash.js'
			},
			maxBufferLength: 30
		},
		offline: {
			enabled: false,
			swUrl: '/site/sw.js',
			scope: '/site/'
		},
		debug: {
			enabled: false,
			panel: true,
			level: 'info'
		},
		ui: {
			theme: 'default',
			lang: 'es',
			customControls: true,
			keyboard: true,
			showFullscreen: true,
			showVolume: true,
			showProgress: true,
			showPlaylist: true,
			showSubtitles: true,
			settingsPanel: true,
			logo: null,
			largeControls: false,
			touchFriendly: false,
			audioOnly: false,
			showPiP: true,
			showCast: false,
			ariaLive: true,
			tvNavigation: false
		}
	};

	var PROFILES = {
		minimal: {
			preload: 'none',
			features: {
				hls: false,
				vimeo: true,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				splitTechBundles: true
			},
			ui: {
				theme: 'minimal',
				customControls: true,
				largeControls: false,
				showFullscreen: false,
				touchFriendly: false
			}
		},
		'android-legacy': {
			preload: 'none',
			techOrder: ['native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				maxBufferLength: 20
			},
			ui: {
				theme: 'minimal',
				customControls: true,
				keyboard: false,
				largeControls: false,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				touchFriendly: true
			}
		},
		ie8: {
			preload: 'metadata',
			techOrder: ['native', 'youtube', 'flash'],
			features: {
				hls: false,
				vimeo: false,
				dailymotion: false,
				codecCheck: false,
				swf: false,
				flash: false
			},
			flash: {
				swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				splitTechBundles: false,
				maxBufferLength: 15
			},
			ui: {
				theme: 'default',
				customControls: true,
				showFullscreen: false,
				largeControls: true,
				legacyNotice: true,
				settingsPanel: false
			}
		},
		'samsung-orsay': {
			preload: 'metadata',
			width: 1280,
			height: 720,
			autoplay: true,
			techOrder: ['orsay', 'native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				dailymotion: false,
				codecCheck: false,
				swf: false,
				flash: false,
				orsay: true
			},
			orsay: {
				httpBase: 'http://10.0.2.2:3080/'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				lazyLoadExternalApis: true,
				splitTechBundles: false,
				maxBufferLength: 15,
				polyfillTier: 'orsay'
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: false,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false,
				showSubtitles: false,
				settingsPanel: false,
				tvNavigation: true
			}
		},
		'samsung-tizen': {
			preload: 'metadata',
			techOrder: ['native', 'hls', 'youtube'],
			features: {
				hls: true,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 25
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false,
				tvNavigation: true
			}
		},
		'samsung-tv': {
			preload: 'metadata',
			techOrder: ['native', 'hls', 'youtube', 'vimeo'],
			features: {
				hls: true,
				vimeo: true,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 30
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: true,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				tvNavigation: true
			}
		},
		'ultra-minimal': {
			preload: 'none',
			techOrder: ['native'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: false,
				flash: false
			},
			memory: {
				preload: 'none',
				lazyLoadPolyfills: true,
				lazyLoadExternalApis: true,
				maxBufferLength: 15
			},
			ui: {
				theme: 'minimal',
				customControls: false,
				keyboard: false,
				showFullscreen: false,
				showVolume: false,
				showProgress: false,
				showPlaylist: false,
				showSubtitles: false,
				settingsPanel: false,
				largeControls: false,
				touchFriendly: false
			}
		}
	};

	function applyLegacyIEProfileTuning(config) {
		var ieVersion;
		var swfOn;

		if (!config || config.profile !== 'ie8') {
			return;
		}

		ieVersion = LegacyUtils.getIEVersion();
		swfOn = LegacyUtils.isSwfEnabled(config);

		if (ieVersion === null || ieVersion > 8) {
			config.techOrder = ['native', 'youtube', 'flash'];
			return;
		}

		if (swfOn) {
			config.techOrder = ['youtube', 'flash', 'native'];
			config.features = LegacyUtils.extend({}, config.features);
			config.features.flash = true;
			config.features.swf = true;
		} else {
			config.techOrder = ['native', 'youtube'];
		}
	}

	window.LegacyConfig = {
		/**
		 * Convierte un JSON externo en opciones de bootstrap.
		 */
		parseExternal: function(json) {
			var data = json || {};
			var config = data.config ? LegacyUtils.extend({}, data.config) : {};
			var keys = ['profile', 'preload', 'controls', 'autoplay', 'volume', 'muted', 'width', 'height', 'techOrder', 'features', 'flash', 'hls', 'youtube', 'dailymotion', 'playlist', 'subtitles', 'memory', 'offline', 'debug', 'kiosk', 'ui'];
			var i;
			var key;

			if (!data.config) {
				for (i = 0; i < keys.length; i++) {
					key = keys[i];
					if (data.hasOwnProperty(key)) {
						config[key] = data[key];
					}
				}
			}

			return {
				config: config,
				src: data.src,
				playlist: data.playlist,
				textTracks: data.textTracks || (config.subtitles && config.subtitles.tracks) || []
			};
		},

		loadJson: function(url, callback) {
			LegacyUtils.loadJson(url, callback);
		},

		resolve: function(userConfig) {
			var config = LegacyUtils.extend({}, BASE_CONFIG);
			var profileName = (userConfig && userConfig.profile) || config.profile;
			var resolvedProfile;
			var profileConfig;

			resolvedProfile = LegacyPlatform && LegacyPlatform.resolveProfile
				? LegacyPlatform.resolveProfile(profileName)
				: profileName;

			profileConfig = PROFILES[resolvedProfile] || PROFILES.minimal;

			config = LegacyUtils.extend(config, profileConfig);
			config = LegacyUtils.extend(config, userConfig || {});
			config.profile = resolvedProfile;

			applyLegacyIEProfileTuning(config);

			return config;
		},
		profiles: PROFILES
	};
}(window, window.LegacyUtils, window.LegacyPlatform));
