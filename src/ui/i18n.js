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
			qualityAuto: 'Automática'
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
			qualityAuto: 'Auto'
		}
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
		}
	};
}(window));
