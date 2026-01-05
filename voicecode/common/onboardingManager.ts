/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Onboarding Manager
 *  First-run voice-guided setup
 *--------------------------------------------------------------------------------------------*/

import { PiperEngine } from './piperEngine.js';

export interface IOnboardingConfig {
	wakeWord: string;
	speechRate: number;
	highContrast: boolean;
	audioCues: boolean;
	language: string;
}

export class OnboardingManager {
	private tts: PiperEngine;
	private currentStep = 0;
	private config: IOnboardingConfig = {
		wakeWord: 'Nova',
		speechRate: 1.0,
		highContrast: false,
		audioCues: true,
		language: 'en-US'
	};

	private steps = [
		{ id: 'welcome', speak: 'Welcome to VoiceCode Nova. I am your voice-powered coding assistant.' },
		{ id: 'wakeword', speak: 'What name would you like to use to wake me up? Say Nova, Orion, Atlas, or your preferred name.' },
		{ id: 'voice', speak: 'Would you like me to speak faster, slower, or keep the current speed?' },
		{ id: 'accessibility', speak: 'Would you like to enable high contrast mode? Say yes or no.' },
		{ id: 'tutorial', speak: 'Let me teach you some commands. Say Hey Nova, read line to try.' },
		{ id: 'complete', speak: 'Setup complete! Say Hey Nova anytime to activate me. Happy coding!' }
	];

	constructor(tts: PiperEngine) {
		this.tts = tts;
	}

	async start(): Promise<void> {
		this.currentStep = 0;
		await this.runStep();
	}

	async next(): Promise<void> {
		if (this.currentStep < this.steps.length - 1) {
			this.currentStep++;
			await this.runStep();
		}
	}

	async handleInput(input: string): Promise<void> {
		const step = this.steps[this.currentStep];
		const lower = input.toLowerCase();

		switch (step.id) {
			case 'wakeword':
				if (lower.includes('orion')) this.config.wakeWord = 'Orion';
				else if (lower.includes('atlas')) this.config.wakeWord = 'Atlas';
				else if (lower.includes('codmate')) this.config.wakeWord = 'CodeMate';
				await this.tts.speak(`Great! I will respond to Hey ${this.config.wakeWord}.`);
				break;

			case 'voice':
				if (lower.includes('faster')) this.config.speechRate = 1.3;
				else if (lower.includes('slower')) this.config.speechRate = 0.8;
				await this.tts.speak('Voice settings updated.');
				break;

			case 'accessibility':
				this.config.highContrast = lower.includes('yes');
				await this.tts.speak(this.config.highContrast ? 'High contrast enabled.' : 'Keeping standard colors.');
				break;
		}

		await this.next();
	}

	getConfig(): IOnboardingConfig {
		return this.config;
	}

	private async runStep(): Promise<void> {
		const step = this.steps[this.currentStep];
		await this.tts.speak(step.speak);
	}
}
