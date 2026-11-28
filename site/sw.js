/*! Legacy Player - Service Worker (modo offline básico) */
/* eslint-disable no-restricted-globals */
(function() {
	'use strict';

	var CACHE_NAME = 'legacy-player-v1.3.0';
	var PRECACHE = [
		'./offline.html',
		'./index.html',
		'./favicon.ico',
		'../dist/legacy-player.js',
		'../dist/legacy-player.min.js',
		'../src/css/legacy-player.css'
	];

	self.addEventListener('install', function(event) {
		event.waitUntil(
			caches.open(CACHE_NAME).then(function(cache) {
				return cache.addAll(PRECACHE);
			}).then(function() {
				return self.skipWaiting();
			})
		);
	});

	self.addEventListener('activate', function(event) {
		event.waitUntil(
			caches.keys().then(function(keys) {
				return Promise.all(keys.map(function(key) {
					if (key !== CACHE_NAME) {
						return caches.delete(key);
					}
					return null;
				}));
			}).then(function() {
				return self.clients.claim();
			})
		);
	});

	self.addEventListener('fetch', function(event) {
		var request = event.request;
		var url;

		if (request.method !== 'GET') {
			return;
		}

		try {
			url = new URL(request.url);
		} catch (e) {
			return;
		}

		if (url.origin !== self.location.origin) {
			return;
		}

		/* Red primero: evita servir JS/HTML obsoletos cuando el SW quedó activo */
		event.respondWith(
			fetch(request).then(function(response) {
				if (response && response.status === 200 && response.type === 'basic') {
					if (/\.(js|css|html)$/i.test(url.pathname)) {
						var copy = response.clone();
						caches.open(CACHE_NAME).then(function(cache) {
							cache.put(request, copy);
						});
					}
				}
				return response;
			}).catch(function() {
				return caches.match(request).then(function(cached) {
					if (cached) {
						return cached;
					}
					if (request.mode === 'navigate') {
						return caches.match('./offline.html');
					}
					return undefined;
				});
			})
		);
	});
}());
