/*! @preserve Legacy Player - detección de plataforma y perfil */
(function(window, LegacyUtils) {
	'use strict';

	var PROFILE_ORDER = [
		'ie8',
		'samsung-orsay',
		'samsung-tizen',
		'android-legacy',
		'samsung-tv',
		'minimal'
	];

	function parseAndroidVersion(ua) {
		var match = ua.match(/Android\s+([\d.]+)/i);
		if (!match || !match[1]) {
			return null;
		}
		return parseFloat(match[1]);
	}

	function parseMsieVersion(ua) {
		var match = ua.match(/MSIE\s+([\d.]+)/i);
		if (match && match[1]) {
			return parseInt(match[1], 10);
		}
		if (/Trident\/[\d.]+/.test(ua)) {
			match = ua.match(/rv:([\d.]+)/i);
			if (match && match[1]) {
				return parseInt(match[1], 10);
			}
		}
		return null;
	}

	function detectCapabilities() {
		var caps = {
			touch: false,
			html5Video: false,
			hlsNative: false,
			coarsePointer: false,
			tvLike: false,
			lowMemory: false
		};
		var video;
		var nav = typeof navigator !== 'undefined' ? navigator : null;

		if (typeof window !== 'undefined' && ('ontouchstart' in window || (nav && nav.maxTouchPoints > 0))) {
			caps.touch = true;
		}

		if (LegacyUtils.supportsHtml5Video) {
			caps.html5Video = LegacyUtils.supportsHtml5Video();
		}

		if (caps.html5Video && typeof document !== 'undefined') {
			video = document.createElement('video');
			if (video.canPlayType && video.canPlayType('application/vnd.apple.mpegurl') !== '') {
				caps.hlsNative = true;
			}
		}

		if (nav && nav.deviceMemory && nav.deviceMemory <= 2) {
			caps.lowMemory = true;
		}

		if (typeof window !== 'undefined' && window.matchMedia) {
			try {
				caps.coarsePointer = window.matchMedia('(pointer: coarse)').matches;
				caps.tvLike = window.matchMedia('(hover: none) and (min-width: 720px)').matches;
			} catch (ignoreMatch) {}
		}

		return caps;
	}

	function detectPlatform(userAgent) {
		var ua = (userAgent || (typeof navigator !== 'undefined' && navigator.userAgent) || '').toString();
		var info = {
			ua: ua,
			platform: 'desktop',
			os: 'unknown',
			osVersion: null,
			device: 'unknown',
			isTV: false,
			isMobile: false,
			isLegacyIE: false,
			hasFlash: false,
			suggestedProfile: 'minimal'
		};
		var androidVersion;
		var compat;
		var engineVersion;
		var caps = detectCapabilities();

		info.capabilities = caps;

		compat = LegacyUtils.getIECompatibilityInfo
			? LegacyUtils.getIECompatibilityInfo(ua)
			: { uaVersion: parseMsieVersion(ua), documentMode: null, engineVersion: parseMsieVersion(ua), isMismatch: false };

		engineVersion = compat.engineVersion;

		if (compat.uaVersion !== null) {
			info.ieBrowserVersion = compat.uaVersion;
		}
		if (compat.documentMode !== null) {
			info.documentMode = compat.documentMode;
		}
		if (engineVersion !== null) {
			info.ieVersion = engineVersion;
		}
		if (compat.isMismatch) {
			info.ieMismatch = true;
		}

		if (engineVersion !== null && engineVersion <= 8) {
			info.platform = 'ie';
			info.os = 'windows';
			info.isLegacyIE = true;
			info.suggestedProfile = 'ie8';
			info.hasFlash = LegacyUtils.hasFlashPlugin();
			return info;
		}

		if (/Maple|SmartHub|SMART-TV|SmartTV|Orsay/i.test(ua) && !/Tizen/i.test(ua)) {
			info.platform = 'samsung-tv';
			info.device = 'orsay';
			info.os = 'orsay';
			info.isTV = true;
			info.suggestedProfile = 'samsung-orsay';
			return info;
		}

		if (/Tizen/i.test(ua) || (/SMART-TV/i.test(ua) && /TV/i.test(ua) && /AppleWebKit/i.test(ua))) {
			info.platform = 'samsung-tv';
			info.device = 'tizen';
			info.os = 'tizen';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tizen';
			return info;
		}

		androidVersion = parseAndroidVersion(ua);
		if (androidVersion !== null) {
			info.platform = 'android';
			info.os = 'android';
			info.osVersion = androidVersion;
			info.isMobile = true;
			if (androidVersion < 6) {
				info.suggestedProfile = 'android-legacy';
			} else {
				info.suggestedProfile = 'minimal';
			}
			return info;
		}

		if (/iPhone|iPad|iPod/i.test(ua)) {
			info.platform = 'ios';
			info.os = 'ios';
			info.isMobile = true;
			info.suggestedProfile = 'minimal';
			return info;
		}

		if (/SMART-TV|SmartTV|NetCast|WebOS|webOS|HbbTV|Opera TV/i.test(ua)) {
			info.platform = 'tv';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tv';
			return info;
		}

		if (caps.tvLike && !caps.touch) {
			info.platform = 'tv';
			info.isTV = true;
			info.suggestedProfile = 'samsung-tv';
			return info;
		}

		if (caps.lowMemory && caps.touch) {
			info.suggestedProfile = 'android-legacy';
		}

		info.suggestedProfile = 'minimal';
		return info;
	}

	function resolveProfile(profileName, userAgent) {
		var name = (profileName || 'minimal').toString();
		var detected;

		if (name !== 'auto') {
			return name;
		}

		detected = detectPlatform(userAgent);
		return detected.suggestedProfile || 'minimal';
	}

	/**
	 * Texto legible para UI / depuracion (compatible IE8).
	 */
	function formatLabel(info, appliedProfile) {
		var parts = [];
		var labelInfo = info || detectPlatform();

		if (labelInfo.ieMismatch && labelInfo.ieBrowserVersion !== null && labelInfo.ieBrowserVersion !== undefined &&
				labelInfo.documentMode !== null && labelInfo.documentMode !== undefined) {
			parts.push('UA IE' + labelInfo.ieBrowserVersion + ' / motor IE' + labelInfo.documentMode);
		} else if (labelInfo.ieVersion !== null && labelInfo.ieVersion !== undefined) {
			parts.push('IE ' + labelInfo.ieVersion);
		} else if (labelInfo.isLegacyIE) {
			parts.push('IE legacy');
		}

		if (labelInfo.platform && labelInfo.platform !== 'desktop') {
			parts.push(labelInfo.platform);
		}

		if (labelInfo.device && labelInfo.device !== 'unknown') {
			parts.push(labelInfo.device);
		}

		if (labelInfo.os && labelInfo.os !== 'unknown' && labelInfo.os !== labelInfo.platform) {
			parts.push(labelInfo.os);
		}

		if (labelInfo.osVersion !== null && labelInfo.osVersion !== undefined) {
			parts.push('v' + labelInfo.osVersion);
		}

		if (labelInfo.isTV) {
			parts.push('TV');
		} else if (labelInfo.isMobile) {
			parts.push('movil');
		}

		if (labelInfo.documentMode !== null && labelInfo.documentMode !== undefined && labelInfo.documentMode < 8) {
			parts.push('modo doc bajo');
		}

		if (labelInfo.hasFlash) {
			parts.push('Flash');
		}

		parts.push('sugerido:' + (labelInfo.suggestedProfile || 'minimal'));

		if (appliedProfile && appliedProfile !== labelInfo.suggestedProfile) {
			parts.push('aplicado:' + appliedProfile);
		}

		return parts.join(' · ');
	}

	window.LegacyPlatform = {
		detect: detectPlatform,
		detectCapabilities: detectCapabilities,
		resolveProfile: resolveProfile,
		formatLabel: formatLabel,
		profiles: PROFILE_ORDER
	};
}(window, window.LegacyUtils));
