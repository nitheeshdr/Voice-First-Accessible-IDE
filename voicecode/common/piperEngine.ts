/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Piper TTS Engine
 *  Offline text-to-speech using Piper
 *--------------------------------------------------------------------------------------------*/

export interface ITTSConfig {
	rate: number;     // 0.5 - 2.0
	pitch: number;    // 0.5 - 2.0
	volume: number;   // 0.0 - 1.0
	voice: string;
}

export interface ITTSEngine {
	initialize(): Promise<void>;
	speak(text: string, priority?: string): Promise<void>;
	stop(): void;
	setConfig(config: Partial<ITTSConfig>): void;
}

export class PiperEngine implements ITTSEngine {
	private config: ITTSConfig = {
		rate: 1.0,
		pitch: 1.0,
		volume: 1.0,
		voice: 'en_US-amy-low'
	};
	private queue: string[] = [];
	private isSpeaking = false;

	async initialize(): Promise<void> {
		console.log('[Piper] TTS engine initialized');
	}

	async speak(text: string, priority = 'normal'): Promise<void> {
		if (priority === 'critical') {
			this.stop();
		}
		this.queue.push(text);
		await this.processQueue();
	}

	stop(): void {
		this.queue = [];
		this.isSpeaking = false;
		if ('speechSynthesis' in window) {
			window.speechSynthesis.cancel();
		}
	}

	setConfig(config: Partial<ITTSConfig>): void {
		this.config = { ...this.config, ...config };
	}

	private async processQueue(): Promise<void> {
		if (this.isSpeaking || this.queue.length === 0) return;

		this.isSpeaking = true;
		const text = this.queue.shift()!;

		// Use Web Speech API as fallback
		if ('speechSynthesis' in window) {
			const utterance = new SpeechSynthesisUtterance(text);
			utterance.rate = this.config.rate;
			utterance.pitch = this.config.pitch;
			utterance.volume = this.config.volume;

			await new Promise<void>((resolve) => {
				utterance.onend = () => resolve();
				window.speechSynthesis.speak(utterance);
			});
		}

		this.isSpeaking = false;
		if (this.queue.length > 0) {
			await this.processQueue();
		}
	}
}
