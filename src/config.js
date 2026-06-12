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
		techOrder: ['native', 'hls', 'youtube', 'vimeo'],
		features: {
			hls: true,
			vimeo: true,
			codecCheck: true,
			flash: false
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
		playlist: {
			autoAdvance: true,
			loop: false,
			playOnAdvance: true
		},
		memory: {
			preload: 'none',
			lazyLoadPolyfills: true,
			lazyLoadExternalApis: true,
			maxBufferLength: 30
		},
		offline: {
			enabled: false,
			swUrl: '/sw.js',
			scope: './'
		},
		ui: {
			theme: 'default',
			customControls: true,
			keyboard: true,
			showFullscreen: true,
			showVolume: true,
			showProgress: true,
			showPlaylist: true,
			largeControls: false,
			touchFriendly: false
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
				lazyLoadPolyfills: true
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
			techOrder: ['youtube', 'flash', 'native'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: false,
				flash: true
			},
			flash: {
				swfUrl: 'https://releases.flowplayer.org/swf/flowplayer-3.2.18.swf'
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false
			},
			ui: {
				theme: 'default',
				customControls: true,
				showFullscreen: false,
				largeControls: true
			}
		},
		'samsung-orsay': {
			preload: 'metadata',
			techOrder: ['native', 'youtube'],
			features: {
				hls: false,
				vimeo: false,
				codecCheck: true,
				flash: false
			},
			memory: {
				preload: 'metadata',
				lazyLoadPolyfills: false,
				maxBufferLength: 20
			},
			ui: {
				theme: 'tv',
				customControls: true,
				keyboard: true,
				showFullscreen: false,
				showVolume: true,
				showProgress: true,
				largeControls: true,
				touchFriendly: false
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
				touchFriendly: false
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
				largeControls: true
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
				largeControls: false,
				touchFriendly: false
			}
		}
	};

	window.LegacyConfig = {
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

			return config;
		},
		profiles: PROFILES
	};
}(window, window.LegacyUtils, window.LegacyPlatform));
