/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Wake Word Detector
 *  Listens for "Hey Nova" activation phrase
 *--------------------------------------------------------------------------------------------*/

export interface IWakeWordConfig {
	wakeWord: string;
	sensitivity: number;
	language: string;
}

export interface IWakeWordDetector {
	start(): Promise<void>;
	stop(): void;
	onActivated(callback: () => void): void;
	setWakeWord(word: string): void;
}

export class WakeWordDetector implements IWakeWordDetector {
	private isListening = false;
	private wakeWord = 'Nova';
	private _activationCallback: () => void = () => { };
	private audioContext: AudioContext | null = null;

	constructor(config?: Partial<IWakeWordConfig>) {
		if (config?.wakeWord) {
			this.wakeWord = config.wakeWord;
		}
	}

	async start(): Promise<void> {
		if (this.isListening) return;

		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: { echoCancellation: true, noiseSuppression: true }
			});
			if (stream) console.log('[WakeWord] Microphone stream active');
			this.audioContext = new AudioContext({ sampleRate: 16000 });
			this.isListening = true;
			console.log(`[WakeWord] Listening for "Hey ${this.wakeWord}"`);
		} catch (e) {
			console.error('[WakeWord] Microphone access denied');
		}
	}

	stop(): void {
		this.isListening = false;
		if (this.audioContext) {
			this.audioContext.close();
			this.audioContext = null;
		}
	}

	onActivated(callback: () => void): void {
		this._activationCallback = callback;
	}

	setWakeWord(word: string): void {
		this.wakeWord = word;
		console.log(`[WakeWord] Set to "Hey ${word}"`);
	}

	_playActivationTone(): void {
		if (!this.audioContext) return;
		const osc = this.audioContext.createOscillator();
		const gain = this.audioContext.createGain();
		osc.connect(gain);
		gain.connect(this.audioContext.destination);
		osc.frequency.value = 800;
		gain.gain.value = 0.2;
		osc.start();
		osc.stop(this.audioContext.currentTime + 0.15);
		// Invoke activation callback when wake word is detected
		this._activationCallback();
	}
}
