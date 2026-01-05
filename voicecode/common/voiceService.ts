/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Voice Service
 *  Main orchestrator for all voice features
 *--------------------------------------------------------------------------------------------*/

import { Disposable } from '../../../../base/common/lifecycle.js';
import { WakeWordDetector } from './wakeWordDetector.js';
import { VoskEngine } from './voskEngine.js';
import { PiperEngine } from './piperEngine.js';
import { OpenRouterClient } from './openRouterClient.js';
import { CommandParser } from './commandParser.js';
import { AccessibilityManager } from './accessibilityManager.js';
import { OnboardingManager } from './onboardingManager.js';
import { VoiceLogger } from './voiceLogger.js';
import { ProjectScaffolder } from './projectScaffolder.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';

export interface IVoiceServiceConfig {
	wakeWord: string;
	apiKey?: string;
	model?: string;
	offlineMode: boolean;
}

export class VoiceService extends Disposable {
	private wakeWord: WakeWordDetector;
	private stt: VoskEngine;
	private tts: PiperEngine;
	private ai: OpenRouterClient;
	private parser: CommandParser;
	private accessibility: AccessibilityManager;
	private onboarding: OnboardingManager;
	private isActive = false;
	private isInitialized = false;
	private logger: VoiceLogger | null;
	// @ts-expect-error - Will be used for project scaffolding in future
	private _scaffolder: ProjectScaffolder | null;
	// @ts-expect-error - Will be used for service access in future
	private _accessor: ServicesAccessor | null;

	constructor(
		config?: Partial<IVoiceServiceConfig>,
		logger?: VoiceLogger | null,
		scaffolder?: ProjectScaffolder | null,
		accessor?: ServicesAccessor
	) {
		super();

		this.logger = logger || null;
		this._scaffolder = scaffolder || null;
		this._accessor = accessor || null;

		this.wakeWord = new WakeWordDetector({ wakeWord: config?.wakeWord || 'Nova' });
		this.stt = new VoskEngine();
		this.tts = new PiperEngine();
		this.ai = new OpenRouterClient({
			apiKey: config?.apiKey,
			model: config?.model || 'qwen/qwen-2.5-72b-instruct',
			localFallback: config?.offlineMode
		});
		this.parser = new CommandParser();
		this.accessibility = new AccessibilityManager();
		this.onboarding = new OnboardingManager(this.tts);

		if (this.logger) {
			this.logger.info(`Voice service created with model: ${config?.model || 'qwen/qwen-2.5-72b-instruct'}`);
		}
	}

	async initialize(): Promise<void> {
		if (this.isInitialized) {
			console.log('[VoiceService] Already initialized');
			return;
		}

		try {
			console.log('[VoiceService] Initializing...');

			await this.stt.initialize();
			await this.tts.initialize();
			this.accessibility.initialize();

			this.wakeWord.onActivated(() => this.onWakeWordDetected());
			this.stt.onResult((result) => this.onSpeechResult(result));

			await this.wakeWord.start();
			this.isInitialized = true;

			console.log('[VoiceService] ✅ Initialized - Say "Hey Nova"');
			await this.tts.speak('Voice service ready. Say Hey Nova to begin.');
		} catch (error) {
			console.error('[VoiceService] Initialization failed:', error);
			throw error;
		}
	}

	async activate(): Promise<void> {
		if (!this.isInitialized) {
			await this.initialize();
		}
		console.log('[VoiceService] Voice activated - Listening...');
		await this.tts.speak('Voice activated');
	}

	async readCurrentLine(text: string): Promise<void> {
		if (!text || text.trim() === '') {
			await this.tts.speak('No content on current line');
			return;
		}
		console.log('[VoiceService] Reading:', text);
		await this.tts.speak(text);
	}

	async readErrors(errors: string[]): Promise<void> {
		if (!errors || errors.length === 0) {
			await this.tts.speak('No errors found');
			return;
		}
		await this.tts.speak(`Found ${errors.length} error${errors.length > 1 ? 's' : ''}`);
		for (const error of errors) {
			await this.tts.speak(error);
		}
	}

	async generateCode(prompt: string): Promise<string> {
		console.log('[VoiceService] Generating code for:', prompt);
		await this.tts.speak('Generating code');
		try {
			const code = await this.ai.generateCode(prompt);
			await this.tts.speak('Code generated');
			return code;
		} catch (error) {
			console.error('[VoiceService] Code generation failed:', error);
			await this.tts.speak('Code generation failed');
			throw error;
		}
	}

	async explainCode(code: string): Promise<void> {
		console.log('[VoiceService] Explaining code');
		await this.tts.speak('Analyzing code');
		try {
			const explanation = await this.ai.explainCode(code);
			await this.tts.speak(explanation);
		} catch (error) {
			console.error('[VoiceService] Explanation failed:', error);
			await this.tts.speak('Failed to explain code');
		}
	}

	async startOnboarding(): Promise<void> {
		await this.onboarding.start();
	}

	private async onWakeWordDetected(): Promise<void> {
		console.log('[VoiceService] Wake word detected!');
		this.accessibility.playAudioCue('activate');
		await this.tts.speak('Yes?');
		this.isActive = true;
		await this.stt.startRecognition();
	}

	private async onSpeechResult(result: { text: string; isFinal: boolean }): Promise<void> {
		if (!result.isFinal || !this.isActive) return;

		console.log('[VoiceService] Speech recognized:', result.text);
		const command = this.parser.parse(result.text);

		if (command.command !== 'unknown') {
			await this.executeCommand(command);
		} else {
			await this.tts.speak('Command not recognized. Say help for available commands.');
		}

		this.isActive = false;
		this.stt.stopRecognition(); // Ensure recognition stops after processing a command
	}

	private async executeCommand(cmd: { command: string; args: string[] }): Promise<void> {
		console.log('[VoiceService] Executing command:', cmd.command, cmd.args);

		switch (cmd.command) {
			case 'readLine':
				await this.tts.speak('Reading current line');
				this.accessibility.playAudioCue('success');
				break;

			case 'readErrors':
				await this.tts.speak('Reading errors');
				break;

			case 'aiGenerate':
				await this.tts.speak('Generating code');
				const code = await this.ai.generateCode(cmd.args[0] || '');
				console.log('[VoiceService] Generated code:', code);
				await this.tts.speak('Code generated');
				break;

			case 'aiExplain':
				await this.tts.speak('Explaining code');
				break;

			case 'aiFix':
				await this.tts.speak('Fixing error');
				break;

			case 'goToLine':
				await this.tts.speak(`Going to line ${cmd.args[0]}`);
				break;

			case 'createFile':
				await this.tts.speak(`Creating file ${cmd.args[0]}`);
				break;

			case 'help':
				await this.tts.speak('Available commands: read line, read errors, go to line, generate code, explain code, fix error, create file, and more. Check documentation for full list.');
				break;

			default:
				await this.tts.speak('Command not yet implemented');
		}
	}

	override dispose(): void {
		this.wakeWord.stop();
		this.stt.destroy();
		super.dispose();
	}
}
