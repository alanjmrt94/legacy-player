/* global QUnit, LegacyUtils, LegacyPlatform, LegacyPlayer, LegacyConfig */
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

	QUnit.module('LegacyPlatform');

	QUnit.test('detect Android legacy', function(assert) {
		var ua = 'Mozilla/5.0 (Linux; Android 4.4.2; GT-I9500) AppleWebKit/537.36 Chrome/30.0.0.0 Mobile Safari/537.36';
		assert.strictEqual(LegacyPlatform.detect(ua).suggestedProfile, 'android-legacy');
	});

	QUnit.module('LegacyPlayer API');

	QUnit.test('VERSION definida', function(assert) {
		assert.ok(LegacyPlayer.VERSION);
		assert.ok(LegacyPlayer.VERSION.indexOf('0.') === 0);
	});

	QUnit.test('config resolve ultra-minimal', function(assert) {
		var cfg = LegacyConfig.resolve({ profile: 'ultra-minimal' });
		assert.strictEqual(cfg.profile, 'ultra-minimal');
		assert.strictEqual(cfg.ui.customControls, false);
		assert.strictEqual(cfg.features.hls, false);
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
}());
