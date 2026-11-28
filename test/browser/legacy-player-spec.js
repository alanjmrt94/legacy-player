/* global QUnit, LegacyUtils, LegacyPlatform, LegacyPlayer, LegacyConfig, LegacyI18n */
(function() {
	'use strict';

	QUnit.module('LegacyUtils');

	QUnit.test('detectSourceType YouTube', function(assert) {
		assert.strictEqual(
			LegacyUtils.detectSourceType('https://www.youtube.com/watch?v=RD83oy7ksUE'),
			'youtube'
		);
	});

	QUnit.test('detectSourceType Vimeo', function(assert) {
		assert.strictEqual(LegacyUtils.detectSourceType('https://vimeo.com/76979871'), 'vimeo');
	});

	QUnit.test('detectSourceType demo MP4 H.264', function(assert) {
		assert.strictEqual(
			LegacyUtils.detectSourceType(
				'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4'
			),
			'native'
		);
		assert.strictEqual(
			LegacyUtils.detectSourceType('https://cdn.example.com/clip/BigBuckBunny_640x360.m4v'),
			'native'
		);
	});

	QUnit.module('LegacyPlatform');

	QUnit.test('detect Android legacy', function(assert) {
		var ua = 'Mozilla/5.0 (Linux; Android 4.4.2; GT-I9500) AppleWebKit/537.36 Chrome/30.0.0.0 Mobile Safari/537.36';
		assert.strictEqual(LegacyPlatform.detect(ua).suggestedProfile, 'android-legacy');
	});

	QUnit.test('detect Samsung Orsay / Tizen', function(assert) {
		var orsayUa = 'Mozilla/5.0 (SmartHub; SMART-TV; U; Maple2012) AppleWebKit/534.7 Safari/534.7 SmartTV';
		var tizenUa = 'Mozilla/5.0 (Linux; Tizen 2.4.0) AppleWebKit/538.1 (KHTML, like Gecko) Version/2.4.0 TV Safari/538.1';
		assert.strictEqual(LegacyPlatform.detect(orsayUa).suggestedProfile, 'samsung-orsay');
		assert.strictEqual(LegacyPlatform.detect(tizenUa).suggestedProfile, 'samsung-tizen');
	});

	QUnit.module('LegacyPlayer API');

	QUnit.test('VERSION definida', function(assert) {
		assert.ok(LegacyPlayer.VERSION);
		assert.ok(/^\d+\.\d+\.\d+$/.test(LegacyPlayer.VERSION), 'semver');
	});

	QUnit.test('config resolve ultra-minimal', function(assert) {
		var cfg = LegacyConfig.resolve({ profile: 'ultra-minimal' });
		assert.strictEqual(cfg.profile, 'ultra-minimal');
		assert.strictEqual(cfg.ui.customControls, false);
		assert.strictEqual(cfg.features.hls, false);
	});

	QUnit.test('perfiles Samsung activan tvNavigation', function(assert) {
		assert.strictEqual(LegacyConfig.resolve({ profile: 'samsung-orsay' }).ui.tvNavigation, true);
		assert.strictEqual(LegacyConfig.resolve({ profile: 'samsung-tizen' }).ui.tvNavigation, true);
		assert.strictEqual(LegacyConfig.resolve({ profile: 'minimal' }).ui.tvNavigation, false);
	});

	QUnit.test('perfil samsung-orsay prioriza tech orsay', function(assert) {
		var cfg = LegacyConfig.resolve({ profile: 'samsung-orsay' });
		assert.ok(cfg.techOrder.indexOf('orsay') !== -1, 'incluye orsay');
		assert.strictEqual(cfg.techOrder[0], 'orsay');
	});

	QUnit.test('playlist next/prev index', function(assert) {
		var done = assert.async();
		var fixture = document.createElement('div');
		document.getElementById('qunit-fixture').appendChild(fixture);

		LegacyPlayer.bootstrap({
			el: fixture,
			playlist: [
				'https://example.com/a.mp4',
				'https://example.com/b.mp4'
			],
			config: {
				profile: 'ultra-minimal',
				playlist: { playOnAdvance: false }
			}
		}, function(err, player) {
			assert.notOk(err, 'sin error de bootstrap');
			assert.strictEqual(player.playlist().length, 2);
			assert.strictEqual(player.playlistIndex(), 0);
			player.next();
			assert.strictEqual(player.playlistIndex(), 1);
			assert.strictEqual(player.currentPlaylistItem(), 'https://example.com/b.mp4');
			player.prev();
			assert.strictEqual(player.playlistIndex(), 0);
			player.destroy();
			done();
		});
	});

	QUnit.test('textTracks API', function(assert) {
		var done = assert.async();
		var fixture = document.createElement('div');
		document.getElementById('qunit-fixture').appendChild(fixture);

		LegacyPlayer.bootstrap({
			el: fixture,
			src: 'https://example.com/a.mp4',
			textTracks: [
				{ src: 'sub.vtt', label: 'ES', default: true },
				{ src: 'en.vtt', label: 'EN' }
			],
			config: {
				profile: 'ultra-minimal',
				ui: { customControls: false }
			}
		}, function(err, player) {
			assert.notOk(err);
			assert.strictEqual(player.textTracks().length, 2);
			assert.strictEqual(player.textTrack(), 0);
			player.textTrack(-1);
			assert.strictEqual(player.textTrack(), -1);
			assert.ok(player.hasTextTracks());
			player.destroy();
			done();
		});
	});

	QUnit.test('detectSourceType Dailymotion', function(assert) {
		assert.strictEqual(
			LegacyUtils.detectSourceType('https://www.dailymotion.com/video/x7tfy3'),
			'dailymotion'
		);
	});

	QUnit.test('LegacyI18n ES/EN', function(assert) {
		assert.strictEqual(LegacyI18n.t('play', 'es'), 'Play');
		assert.strictEqual(LegacyI18n.t('pause', 'en'), 'Pause');
		assert.strictEqual(LegacyI18n.resolveLang({ lang: 'en' }), 'en');
	});

	QUnit.test('LegacyConfig.parseExternal', function(assert) {
		var parsed = LegacyConfig.parseExternal({
			profile: 'minimal',
			src: 'x.mp4',
			ui: { theme: 'tv' }
		});
		assert.strictEqual(parsed.config.profile, 'minimal');
		assert.strictEqual(parsed.config.ui.theme, 'tv');
		assert.strictEqual(parsed.src, 'x.mp4');
	});
}());
