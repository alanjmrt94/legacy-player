#!/usr/bin/env node
/**
 * Tests unitarios de LegacyUtils (Node.js, sin navegador).
 */
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var utilsPath = path.join(root, 'src', 'utils.js');
var passed = 0;
var failed = 0;

function assert(condition, message) {
	if (condition) {
		passed++;
		return;
	}
	failed++;
	console.error('FAIL: ' + message);
}

function loadLegacyUtils() {
	var sandbox = {
		window: {},
		document: {
			createElement: function() {
				return {};
			},
			createEvent: function() {
				return { initEvent: function() {} };
			}
		},
		navigator: { userAgent: 'Node.js test' }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	return sandbox.window.LegacyUtils;
}

function loadLegacyPlatform() {
	var sandbox = {
		window: {},
		document: {},
		navigator: { userAgent: 'Node.js test' }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'platform.js'), 'utf8'), sandbox);
	return sandbox.window.LegacyPlatform;
}

var LegacyUtils = loadLegacyUtils();
var LegacyPlatform = loadLegacyPlatform();

assert(LegacyUtils.detectSourceType('https://www.youtube.com/watch?v=abc12345678') === 'youtube', 'detecta YouTube watch');
assert(LegacyUtils.detectSourceType('https://youtu.be/abc12345678') === 'youtube', 'detecta youtu.be');
assert(LegacyUtils.detectSourceType('https://vimeo.com/76979871') === 'vimeo', 'detecta Vimeo');
assert(LegacyUtils.detectSourceType('https://www.dailymotion.com/video/x7tfy3') === 'dailymotion', 'detecta Dailymotion');
assert(LegacyUtils.detectSourceType('https://dai.ly/x7tfy3') === 'dailymotion', 'detecta dai.ly');
assert(LegacyUtils.extractDailymotionId('https://www.dailymotion.com/video/x7tfy3') === 'x7tfy3', 'extrae id Dailymotion');
assert(LegacyUtils.detectSourceType('https://player.vimeo.com/video/76979871') === 'vimeo', 'detecta Vimeo player URL');
assert(LegacyUtils.detectSourceType('https://cdn.example.com/live/stream.m3u8') === 'hls', 'detecta HLS');
assert(LegacyUtils.detectSourceType('https://example.com/video.mp4') === 'native', 'detecta mp4 remoto');
assert(
	LegacyUtils.detectSourceType(
		'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4'
	) === 'native',
	'BBB mp4 demo URL'
);
assert(
	LegacyUtils.detectSourceType('https://cdn.example.com/clip/BigBuckBunny_640x360.m4v') === 'native',
	'm4v remoto es native'
);
assert(LegacyUtils.getMimeTypeForSrc('BigBuckBunny_640x360.m4v') === 'video/mp4', 'mime m4v como mp4');
assert(LegacyUtils.detectSourceType('blob:http://localhost/x') === 'native', 'detecta blob');
assert(LegacyUtils.detectSourceType('') === 'unknown', 'cadena vacía es unknown');

assert(LegacyUtils.extractYouTubeId('https://www.youtube.com/watch?v=RD83oy7ksUE') === 'RD83oy7ksUE', 'extrae id YouTube');
assert(LegacyUtils.extractVimeoId('https://vimeo.com/76979871') === '76979871', 'extrae id Vimeo');

assert(LegacyUtils.getMimeTypeForSrc('video.webm') === 'video/webm', 'mime webm');
assert(LegacyUtils.getMimeTypeForSrc('video.mp4') === 'video/mp4', 'mime mp4');
assert(LegacyUtils.extractYouTubeId('RD83oy7ksUE') === 'RD83oy7ksUE', 'extrae id corto');

assert(LegacyUtils.formatTime(0) === '0:00', 'formatTime cero');
assert(LegacyUtils.formatTime(65) === '1:05', 'formatTime minutos');
assert(LegacyUtils.formatTime(600) === '10:00', 'formatTime diez minutos');

assert(LegacyUtils.extend({ a: 1 }, { b: 2 }).a === 1, 'extend conserva target');
assert(LegacyUtils.extend({ a: 1 }, { b: 2 }).b === 2, 'extend agrega source');

var tracks = LegacyUtils.normalizeTextTracks([
	{ src: 'a.vtt', label: 'ES', default: true },
	{ invalid: true },
	{ src: 'b.vtt', lang: 'en', label: 'EN' }
]);
assert(tracks.length === 2, 'normalizeTextTracks filtra inválidos');
assert(tracks[0].srclang === 'ES' || tracks[0].label === 'ES', 'normalizeTextTracks conserva label');
assert(tracks[0].default === true, 'normalizeTextTracks default');
assert(LegacyUtils.defaultTextTrackIndex(tracks) === 0, 'defaultTextTrackIndex');

function loadLegacyConfig() {
	var sandbox = {
		window: {},
		document: {},
		navigator: { userAgent: 'Node.js test' }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'platform.js'), 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'config.js'), 'utf8'), sandbox);
	return sandbox.window.LegacyConfig;
}

var LegacyConfig = loadLegacyConfig();
var parsed = LegacyConfig.parseExternal({
	profile: 'minimal',
	src: 'video.mp4',
	textTracks: [{ src: 'es.vtt', label: 'ES' }]
});
assert(parsed.config.profile === 'minimal', 'parseExternal profile');
assert(parsed.src === 'video.mp4', 'parseExternal src');
assert(parsed.textTracks.length === 1, 'parseExternal textTracks');

var androidUa = 'Mozilla/5.0 (Linux; Android 4.4.2; GT-I9500 Build/KOT49H) AppleWebKit/537.36 Chrome/30.0.0.0 Mobile Safari/537.36';
var orsayUa = 'Mozilla/5.0 (SmartHub; SMART-TV; U; Maple2012) AppleWebKit/534.7 Safari/534.7 SmartTV';
var tizenUa = 'Mozilla/5.0 (Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1';
var ie8Ua = 'Mozilla/4.0 (compatible; MSIE 8.0; Windows NT 6.1; Trident/4.0)';

assert(LegacyPlatform.detect(androidUa).suggestedProfile === 'android-legacy', 'detecta Android 4.4');
assert(LegacyPlatform.detect(orsayUa).suggestedProfile === 'samsung-orsay', 'detecta Samsung Orsay');
assert(LegacyPlatform.detect(tizenUa).suggestedProfile === 'samsung-tizen', 'detecta Samsung Tizen');
assert(LegacyPlatform.detect(ie8Ua).suggestedProfile === 'ie8', 'detecta IE8');
assert(LegacyPlatform.resolveProfile('auto', androidUa) === 'android-legacy', 'auto perfil Android');
assert(LegacyPlatform.resolveProfile('minimal', androidUa) === 'minimal', 'perfil explícito no auto');

var ie11Ua = 'Mozilla/5.0 (Windows NT 6.3; Trident/7.0; rv:11.0) like Gecko';
var ie9Ua = 'Mozilla/5.0 (compatible; MSIE 9.0; Windows NT 6.1; Trident/5.0)';

assert(LegacyUtils.getIEVersion(ie8Ua) === 8, 'getIEVersion IE8');
assert(LegacyUtils.getIEVersion(ie9Ua) === 9, 'getIEVersion IE9');
assert(LegacyUtils.getIEVersion(ie11Ua) === 11, 'getIEVersion IE11');
assert(LegacyUtils.isIE8OrBelow(ie8Ua) === true, 'isIE8OrBelow IE8');
assert(LegacyUtils.isIE8OrBelow(ie9Ua) === false, 'isIE8OrBelow IE9');
assert(LegacyUtils.preferSliderButtons(ie8Ua) === true, 'preferSliderButtons IE8');
assert(LegacyUtils.preferSliderButtons(ie9Ua) === true, 'preferSliderButtons IE9');
assert(LegacyUtils.preferSliderButtons(ie11Ua) === false, 'preferSliderButtons IE11');
assert(
	LegacyUtils.getYouTubeSwfEmbedUrl('abc', 'yt1').indexOf('https://') === 0,
	'YouTube SWF HTTPS por defecto'
);

(function documentModeLowNotice() {
	var sandbox = {
		window: {},
		document: { documentMode: 5, createElement: function() { return {}; } },
		navigator: { userAgent: ie8Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	assert(sandbox.window.LegacyUtils.isDocumentModeTooLow() === true, 'documentMode 5 es bajo');
	assert(
		sandbox.window.LegacyUtils.getLegacyPlaybackNotice({ features: { swf: true } }, ie8Ua).indexOf('Modo documento') !== -1,
		'aviso modo documento bajo'
	);
}());

assert(LegacyUtils.formatYoutubeSwfError('detalle').indexOf('Flash') !== -1, 'formatYoutubeSwfError');

assert(LegacyUtils.trimString('  abc  ') === 'abc', 'trimString sin polyfill');
assert(LegacyUtils.isIE8OrBelow(ie11Ua) === false, 'isIE8OrBelow IE11 sin doc mode');

(function ie11DocMode8() {
	var sandbox = {
		window: {},
		document: { documentMode: 8, createElement: function() { return {}; } },
		navigator: { userAgent: ie11Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	var compat = sandbox.window.LegacyUtils.getIECompatibilityInfo();
	assert(compat.engineVersion === 8, 'motor IE11 doc mode 8');
	assert(compat.isMismatch === true, 'IE11 UA doc8 es desajuste');
	assert(sandbox.window.LegacyUtils.isIE8OrBelow() === true, 'isIE8OrBelow IE11 doc mode 8');
}());

(function ie8DocMode8() {
	var sandbox = {
		window: {},
		document: { documentMode: 8, createElement: function() { return {}; } },
		navigator: { userAgent: ie8Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	var compat = sandbox.window.LegacyUtils.getIECompatibilityInfo();
	assert(compat.engineVersion === 8, 'motor IE8 doc8');
	assert(compat.isMismatch === false, 'IE8 UA doc8 sin desajuste');
	assert(sandbox.window.LegacyUtils.isIE8OrBelow() === true, 'isIE8OrBelow IE8 doc8');
}());

(function ie8DocMode11Mismatch() {
	var sandbox = {
		window: {},
		document: { documentMode: 11, createElement: function() { return {}; } },
		navigator: { userAgent: ie8Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	var compat = sandbox.window.LegacyUtils.getIECompatibilityInfo();
	assert(compat.isMismatch === true, 'IE8 UA doc11 es desajuste');
	assert(sandbox.window.LegacyUtils.isIE8OrBelow() === false, 'motor IE11 no es IE8');
}());

(function platformIe11DocMode8() {
	var sandbox = {
		window: {},
		document: { documentMode: 8, createElement: function() { return {}; } },
		navigator: { userAgent: ie11Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'platform.js'), 'utf8'), sandbox);
	assert(sandbox.window.LegacyPlatform.detect().suggestedProfile === 'ie8', 'detect IE11 doc8 sugiere ie8');
	assert(sandbox.window.LegacyPlatform.resolveProfile('auto') === 'ie8', 'auto IE11 doc8 resuelve ie8');
}());

assert(LegacyUtils.isSwfEnabled({ features: { swf: false } }) === false, 'isSwfEnabled swf off');
assert(LegacyUtils.isSwfEnabled({ features: { swf: true } }) === true, 'isSwfEnabled swf on');
assert(LegacyUtils.isSwfEnabled({ features: { flash: false } }) === false, 'isSwfEnabled flash off');

var ie8ProfileConfig = LegacyConfig.resolve({ profile: 'ie8' });
assert(ie8ProfileConfig.techOrder[0] === 'native', 'perfil ie8 en host moderno prioriza native');
assert(ie8ProfileConfig.features.swf === false, 'perfil ie8 swf off por defecto');

var ie8Notice = LegacyUtils.getLegacyPlaybackNotice({ features: { swf: false } }, ie8Ua);
assert(ie8Notice && ie8Notice.indexOf('IE7/8') !== -1, 'aviso IE8 sin swf sin HTML5');

var ie8NoticeWithVideo = (function() {
	var sandbox = {
		window: {},
		document: {
			createElement: function(tag) {
				if (tag === 'video') {
					return { canPlayType: function(m) { return m === 'video/mp4' ? 'maybe' : ''; } };
				}
				return {};
			}
		},
		navigator: { userAgent: ie8Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	return sandbox.window.LegacyUtils.getLegacyPlaybackNotice({ features: { swf: false } }, ie8Ua);
})();
assert(ie8NoticeWithVideo === null, 'sin aviso IE8 UA si HTML5 video disponible');

assert(LegacyUtils.getLegacyPlaybackNotice({ features: { swf: false } }, ie9Ua) === null, 'sin aviso en IE9');
assert(LegacyUtils.getLegacyPlaybackNotice({ features: { swf: true } }, ie8Ua) !== null, 'aviso IE8 swf on sin plugin Flash');

function loadLegacyPolyfills(userAgent) {
	var sandbox = {
		window: {},
		document: { createElement: function() { return {}; } },
		navigator: { userAgent: userAgent || 'Node.js test' }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'polyfills', 'loader.js'), 'utf8'), sandbox);
	return sandbox.window.LegacyPolyfills;
}

var PolyfillsNode = loadLegacyPolyfills();
assert(PolyfillsNode.resolveTier({ profile: 'minimal' }) === null, 'tier null en perfil minimal');
assert(PolyfillsNode.resolveTier({ profile: 'samsung-orsay' }) === 'orsay', 'tier orsay');
assert(PolyfillsNode.getTierScripts('orsay').length === 5, 'orsay cinco scripts');

var PolyfillsIE8 = loadLegacyPolyfills(ie8Ua);
assert(PolyfillsIE8.resolveTier({ profile: 'minimal' }) === 'ie8', 'tier ie8 por UA');
assert(PolyfillsIE8.getTierScripts('ie8')[0].indexOf('console-noop') !== -1, 'ie8 incluye console-noop');

var PolyfillsIE9 = loadLegacyPolyfills(ie9Ua);
assert(PolyfillsIE9.resolveTier({ profile: 'ie8' }) === 'ie9', 'tier ie9');

var orsayConfig = LegacyConfig.resolve({ profile: 'samsung-orsay' });
assert(orsayConfig.memory.splitTechBundles === false, 'orsay sin split bundles');
assert(orsayConfig.memory.maxBufferLength === 15, 'orsay maxBuffer 15');
assert(orsayConfig.ui.tvNavigation === true, 'orsay tvNavigation');
assert(orsayConfig.techOrder[0] === 'orsay', 'orsay prioriza plugin Samsung');
assert(orsayConfig.features.orsay === true, 'orsay feature plugin');
assert(LegacyConfig.resolve({ profile: 'samsung-tizen' }).ui.tvNavigation === true, 'tizen tvNavigation');
assert(LegacyConfig.resolve({ profile: 'samsung-tv' }).ui.tvNavigation === true, 'samsung-tv tvNavigation');
assert(LegacyConfig.resolve({ profile: 'minimal' }).ui.tvNavigation === false, 'minimal sin tvNavigation');

(function crossOriginUrl() {
	var sandbox = {
		location: { protocol: 'http:', hostname: 'localhost', port: '3000' },
		document: {
			createElement: function() {
				var el = { protocol: '', hostname: '', port: '', _href: '' };
				Object.defineProperty(el, 'href', {
					set: function(v) {
						var m = String(v).match(/^(https?):\/\/([^/:]+)(?::(\d+))?/i);
						el._href = v;
						if (m) {
							el.protocol = m[1] + ':';
							el.hostname = m[2];
							el.port = m[3] || '';
						}
					},
					get: function() {
						return el._href;
					}
				});
				return el;
			}
		}
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	var U = sandbox.window.LegacyUtils;
	assert(U.isCrossOriginUrl('http://localhost:3000/config.json') === false, 'mismo origen no es cross');
	assert(U.isCrossOriginUrl('https://cdn.example.com/config.json') === true, 'otro host es cross');
	assert(U.formatNotice('Hola {name}', { name: 'TV' }) === 'Hola TV', 'formatNotice');
}());

(function legacyNoticeI18nEn() {
	var sandbox = {
		window: {},
		document: { documentMode: 8, createElement: function() { return {}; } },
		navigator: { userAgent: ie8Ua }
	};
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'ui', 'i18n.js'), 'utf8'), sandbox);
	var notice = sandbox.window.LegacyUtils.getLegacyPlaybackNotice({ features: { swf: false }, ui: { lang: 'en' } }, ie8Ua, 'en');
	assert(notice && notice.indexOf('HTML5 video') !== -1, 'aviso legacy en ingles');
}());

(function castHelpers() {
	var scripts = [];
	var sandbox = {
		window: {},
		document: {
			createElement: function(tag) {
				var el = {
					tagName: tag,
					src: '',
					onload: null,
					onerror: null,
					parentNode: null
				};
				return el;
			},
			getElementsByTagName: function() {
				return [];
			},
			head: {
				appendChild: function(el) {
					scripts.push(el);
					if (el.onload) {
						/* no auto-fire; tests call manually */
					}
				}
			},
			body: {
				appendChild: function(el) {
					scripts.push(el);
				}
			}
		},
		navigator: { userAgent: 'Chrome' },
		chrome: null
	};
	sandbox.window = sandbox;
	sandbox.window.document = sandbox.document;
	vm.runInNewContext(fs.readFileSync(utilsPath, 'utf8'), sandbox);
	var U = sandbox.window.LegacyUtils;

	assert(U.isCastAvailable() === false, 'Cast no disponible sin chrome.cast');
	assert(typeof U.loadCastSender === 'function', 'loadCastSender existe');
	assert(typeof U.requestCastSession === 'function', 'requestCastSession existe');
	assert(/cast_sender\.js/.test(U.CAST_SENDER_URL), 'CAST_SENDER_URL apunta al sender Google');

	var loadErr = 'pending';
	U.loadCastSender(function(err) {
		loadErr = err;
	});
	assert(scripts.length === 1, 'loadCastSender inyecta script');
	assert(scripts[0].src.indexOf('cast_sender') !== -1, 'script Cast sender');

	sandbox.chrome = {
		cast: {
			isAvailable: true,
			requestSession: function(ok) {
				ok({ id: 'mock-session' });
			}
		}
	};
	sandbox.window.chrome = sandbox.chrome;
	assert(U.isCastAvailable() === true, 'Cast disponible con chrome.cast');

	var sessionOk = null;
	U.requestCastSession(function(err, session) {
		sessionOk = !err && session && session.id === 'mock-session';
	});
	assert(sessionOk === true, 'requestCastSession resuelve sesion');
}());

(function i18nOrsayCastKeys() {
	var sandbox = { window: {} };
	sandbox.window = sandbox;
	vm.runInNewContext(fs.readFileSync(path.join(root, 'src', 'ui', 'i18n.js'), 'utf8'), sandbox);
	var I18n = sandbox.window.LegacyI18n;
	assert(I18n.t('orsayPluginMissing', 'es').indexOf('SEF') !== -1, 'i18n orsayPluginMissing ES');
	assert(I18n.t('castUnavailable', 'en').indexOf('Chromecast') !== -1, 'i18n castUnavailable EN');
}());

console.log('\nLegacyUtils tests: ' + passed + ' passed, ' + failed + ' failed\n');
process.exit(failed > 0 ? 1 : 0);
