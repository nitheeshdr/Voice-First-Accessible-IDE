/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Vosk STT Engine
 *  Offline speech-to-text using Vosk
 *--------------------------------------------------------------------------------------------*/

export interface ISTTResult {
	text: string;
	confidence: number;
	isFinal: boolean;
}

export interface ISTTEngine {
	initialize(): Promise<void>;
	startRecognition(): Promise<void>;
	stopRecognition(): void;
	onResult(callback: (result: ISTTResult) => void): void;
	destroy(): void;
}

export class VoskEngine implements ISTTEngine {
	private isInitialized = false;
	_isRecognizing = false;
	_resultCallback: (result: ISTTResult) => void = () => { };
	_modelPath = './models/vosk-model-small-en-us';

	async initialize(): Promise<void> {
		console.log(`[Vosk] Initializing STT engine with ${this._modelPath}`);
		// In real implementation, load Vosk WASM model
		this.isInitialized = true;
		console.log('[Vosk] STT ready');
	}

	async startRecognition(): Promise<void> {
		if (!this.isInitialized) await this.initialize();
		this._isRecognizing = true;
		console.log('[Vosk] Recognition started');
	}

	stopRecognition(): void {
		this._isRecognizing = false;
		console.log('[Vosk] Recognition stopped');
	}

	onResult(callback: (result: ISTTResult) => void): void {
		this._resultCallback = callback;
	}

	destroy(): void {
		this.stopRecognition();
		this.isInitialized = false;
	}
}
