/*! @preserve Legacy Player - i18n ES/EN */
(function(window) {
	'use strict';

	var STRINGS = {
		es: {
			controls: 'Controles de video',
			play: 'Play',
			pause: 'Pausa',
			mute: 'Mute',
			unmute: 'Unmute',
			fullscreen: 'Pantalla completa',
			exitFullscreen: 'Salir',
			prev: 'Anterior en lista',
			next: 'Siguiente en lista',
			seekBack: 'Retroceder 5 s',
			seekForward: 'Avanzar 5 s',
			volDown: 'Bajar volumen',
			volUp: 'Subir volumen',
			progress: 'Progreso',
			volume: 'Volumen',
			subtitles: 'Subtítulos',
			subtitlesOn: 'Subtítulos activos',
			subtitlesActivate: 'Activar subtítulos',
			subtitlesOff: 'Desactivados',
			settings: 'Ajustes',
			settingsTitle: 'Ajustes del reproductor',
			settingsVolume: 'Volumen',
			settingsSubtitles: 'Subtítulos',
			settingsQuality: 'Calidad',
			settingsClose: 'Cerrar',
			qualityAuto: 'Automática',
			qualityHd2160: '2160p (4K)',
			qualityHd1440: '1440p',
			qualityHd1080: '1080p',
			qualityHd720: '720p',
			qualityLarge: '480p',
			qualityMedium: '360p',
			qualitySmall: '240p',
			qualityTiny: '144p',
			legacyNoticeDocMode: 'Modo documento IE{mode} demasiado antiguo para este reproductor. Use DOCTYPE HTML5 y modo IE8 estandar (meta X-UA-Compatible IE=8). Detectado: motor IE{mode}.',
			legacyNoticeNoSwf: 'IE7/8 sin video HTML5. Para YouTube o MP4 active Flash/SWF: ?profile=ie8&swf=1 (requiere Adobe Flash Player). Sin Flash use IE9+ o MP4 via proxy LAN.',
			legacyNoticeNoFlash: 'IE7/8: ?swf=1 activo pero no se detecto Adobe Flash Player. Instale Flash Player o use IE9+ con MP4.',
			pip: 'Picture-in-Picture',
			cast: 'Enviar a TV (Cast)',
			orsayPluginMissing: 'Plugin Samsung Player/SEF no disponible. En Maple/Orsay no hay video HTML5; use el widget en una TV Orsay o un perfil desktop (native).',
			castUnavailable: 'Chromecast no disponible en este navegador.',
			castSessionFailed: 'No se pudo iniciar la sesion Cast.',
			ariaPlaying: 'Reproduciendo',
			ariaPaused: 'Pausado'
		},
		en: {
			controls: 'Video controls',
			play: 'Play',
			pause: 'Pause',
			mute: 'Mute',
			unmute: 'Unmute',
			fullscreen: 'Fullscreen',
			exitFullscreen: 'Exit',
			prev: 'Previous in playlist',
			next: 'Next in playlist',
			seekBack: 'Seek back 5 s',
			seekForward: 'Seek forward 5 s',
			volDown: 'Volume down',
			volUp: 'Volume up',
			progress: 'Progress',
			volume: 'Volume',
			subtitles: 'Subtitles',
			subtitlesOn: 'Subtitles on',
			subtitlesActivate: 'Enable subtitles',
			subtitlesOff: 'Off',
			settings: 'Settings',
			settingsTitle: 'Player settings',
			settingsVolume: 'Volume',
			settingsSubtitles: 'Subtitles',
			settingsQuality: 'Quality',
			settingsClose: 'Close',
			qualityAuto: 'Auto',
			qualityHd2160: '2160p (4K)',
			qualityHd1440: '1440p',
			qualityHd1080: '1080p',
			qualityHd720: '720p',
			qualityLarge: '480p',
			qualityMedium: '360p',
			qualitySmall: '240p',
			qualityTiny: '144p',
			legacyNoticeDocMode: 'Document mode IE{mode} is too old for this player. Use HTML5 DOCTYPE and standard IE8 mode (meta X-UA-Compatible IE=8). Detected: IE{mode} engine.',
			legacyNoticeNoSwf: 'IE7/8 has no HTML5 video. For YouTube or MP4 enable Flash/SWF: ?profile=ie8&swf=1 (requires Adobe Flash Player). Without Flash use IE9+ or MP4 via LAN proxy.',
			legacyNoticeNoFlash: 'IE7/8: ?swf=1 is active but Adobe Flash Player was not detected. Install Flash Player or use IE9+ with MP4.',
			pip: 'Picture-in-Picture',
			cast: 'Cast to TV',
			orsayPluginMissing: 'Samsung Player/SEF plugin unavailable. Maple/Orsay has no HTML5 video; use the Orsay widget on a TV or a desktop (native) profile.',
			castUnavailable: 'Chromecast is not available in this browser.',
			castSessionFailed: 'Could not start a Cast session.',
			ariaPlaying: 'Playing',
			ariaPaused: 'Paused'
		}
	};

	var YT_QUALITY_KEYS = {
		hd2160: 'qualityHd2160',
		hd1440: 'qualityHd1440',
		hd1080: 'qualityHd1080',
		hd720: 'qualityHd720',
		large: 'qualityLarge',
		medium: 'qualityMedium',
		small: 'qualitySmall',
		tiny: 'qualityTiny'
	};

	window.LegacyI18n = {
		strings: STRINGS,

		resolveLang: function(ui) {
			var lang = (ui && ui.lang) || 'es';
			return STRINGS[lang] ? lang : 'es';
		},

		t: function(key, lang) {
			var bucket = STRINGS[lang] || STRINGS.es;
			return bucket[key] || STRINGS.es[key] || key;
		},

		format: function(template, vars) {
			var key;
			var out = template || '';
			if (!vars) {
				return out;
			}
			for (key in vars) {
				if (vars.hasOwnProperty(key)) {
					out = out.replace(new RegExp('\\{' + key + '\\}', 'g'), String(vars[key]));
				}
			}
			return out;
		},

		youtubeQualityLabel: function(level, lang) {
			var key = YT_QUALITY_KEYS[level];
			var bucket;

			if (key) {
				bucket = STRINGS[lang] || STRINGS.es;
				return bucket[key] || STRINGS.es[key] || level;
			}
			return level;
		}
	};
}(window));
