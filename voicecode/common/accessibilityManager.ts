/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Accessibility Manager
 *  Audio cues, keyboard nav, screen reader support
 *--------------------------------------------------------------------------------------------*/

export interface IAccessibilityConfig {
	highContrast: boolean;
	largeText: boolean;
	audioCues: boolean;
	screenReader: boolean;
}

export class AccessibilityManager {
	private audioContext: AudioContext | null = null;
	private config: IAccessibilityConfig = {
		highContrast: false,
		largeText: false,
		audioCues: true,
		screenReader: true
	};

	initialize(): void {
		try {
			this.audioContext = new AudioContext();
		} catch (e) {
			console.warn('[Accessibility] AudioContext not available');
		}
	}

	playAudioCue(type: 'success' | 'error' | 'nav' | 'activate'): void {
		if (!this.config.audioCues || !this.audioContext) return;

		const freqs = { success: [523, 659], error: [440, 349], nav: [587], activate: [784, 988] };
		const freq = freqs[type] || [440];

		freq.forEach((f, i) => {
			const osc = this.audioContext!.createOscillator();
			const gain = this.audioContext!.createGain();
			osc.connect(gain);
			gain.connect(this.audioContext!.destination);
			osc.frequency.value = f;
			gain.gain.value = 0.2;
			const start = this.audioContext!.currentTime + i * 0.15;
			osc.start(start);
			osc.stop(start + 0.15);
		});
	}

	announce(message: string, priority: 'polite' | 'assertive' = 'polite'): void {
		const el = document.getElementById('voicecode-announcer');
		if (el) {
			el.setAttribute('aria-live', priority);
			el.textContent = message;
			setTimeout(() => { el.textContent = ''; }, 1000);
		}
	}

	setHighContrast(enabled: boolean): void {
		this.config.highContrast = enabled;
		document.documentElement.setAttribute('data-voicecode-theme', enabled ? 'high-contrast' : 'default');
	}

	setLargeText(enabled: boolean): void {
		this.config.largeText = enabled;
		document.documentElement.setAttribute('data-voicecode-text', enabled ? 'large' : 'default');
	}

	getConfig(): IAccessibilityConfig {
		return this.config;
	}
}
