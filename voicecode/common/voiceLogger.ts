/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Output Channel Logger
 *  Logs voice activity to VS Code Output panel
 *--------------------------------------------------------------------------------------------*/

import { IOutputService } from '../../../../workbench/services/output/common/output.js';

export class VoiceLogger {
	private static channelName = 'VoiceCode Nova';

	constructor(private outputService: IOutputService) { }

	log(message: string): void {
		const channel = this.outputService.getChannel(VoiceLogger.channelName);
		if (channel) {
			const timestamp = new Date().toLocaleTimeString();
			channel.append(`[${timestamp}] ${message}\n`);
		}
		console.log(`[VoiceCode Nova] ${message}`);
	}

	info(message: string): void {
		this.log(`ℹ️  ${message}`);
	}

	success(message: string): void {
		this.log(`✅ ${message}`);
	}

	error(message: string): void {
		this.log(`❌ ${message}`);
	}

	listening(wakeWord: string): void {
		this.log(`🎤 Listening for "Hey ${wakeWord}"...`);
	}

	recognized(text: string): void {
		this.log(`🗣️  Recognized: "${text}"`);
	}

	executing(command: string): void {
		this.log(`⚙️  Executing: ${command}`);
	}

	show(): void {
		this.outputService.showChannel(VoiceLogger.channelName);
	}
}
