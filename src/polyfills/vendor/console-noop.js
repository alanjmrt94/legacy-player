/*! @preserve Legacy Player - console noop para IE8/Orsay sin consola de desarrollo */
(function(window) {
	'use strict';

	if (typeof window.console === 'undefined') {
		window.console = {};
	}

	var noop = function() {};
	var key;

	if (!console.log) { console.log = noop; }
	if (!console.warn) { console.warn = noop; }
	if (!console.error) { console.error = noop; }
	if (!console.info) { console.info = noop; }

	for (key in console) {
		if (typeof console[key] !== 'function') {
			console[key] = noop;
		}
	}
}(typeof window !== 'undefined' ? window : this));
