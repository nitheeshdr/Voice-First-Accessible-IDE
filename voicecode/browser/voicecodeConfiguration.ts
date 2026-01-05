/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Configuration
 *  VS Code settings for voice-first IDE with accessibility features
 *--------------------------------------------------------------------------------------------*/

import { Registry } from '../../../../platform/registry/common/platform.js';
import { IConfigurationRegistry, Extensions as ConfigurationExtensions, ConfigurationScope } from '../../../../platform/configuration/common/configurationRegistry.js';
import { localize } from '../../../../nls.js';

const voicecodeConfigurationNodeBase = Object.freeze<any>({
	id: 'voicecode',
	order: 100,
	title: localize('voicecodeConfigurationTitle', "VoiceCode Nova"),
	type: 'object'
});

const configurationRegistry = Registry.as<IConfigurationRegistry>(ConfigurationExtensions.Configuration);

// VoiceCode Nova Configuration
configurationRegistry.registerConfiguration({
	...voicecodeConfigurationNodeBase,
	properties: {
		// API & Model Settings
		'voicecode.openrouter.apiKey': {
			type: 'string',
			default: '',
			description: localize('voicecode.openrouter.apiKey', "OpenRouter API key for AI code generation (uses free Qwen 2.5 72B model)"),
			scope: ConfigurationScope.MACHINE,
			tags: ['voicecode']
		},
		'voicecode.openrouter.model': {
			type: 'string',
			default: 'qwen/qwen-2.5-72b-instruct',
			description: localize('voicecode.openrouter.model', "OpenRouter model to use (default: free Qwen 2.5 72B)"),
			enum: ['qwen/qwen-2.5-72b-instruct', 'deepseek/deepseek-coder', 'meta-llama/codellama-70b-instruct'],
			enumDescriptions: [
				localize('voicecode.model.qwen', "Qwen 2.5 72B - Best free model for code generation"),
				localize('voicecode.model.deepseek', "DeepSeek Coder - Specialized for coding"),
				localize('voicecode.model.codellama', "CodeLlama 70B - Meta's code model")
			],
			tags: ['voicecode']
		},
		'voicecode.offlineMode': {
			type: 'boolean',
			default: false,
			description: localize('voicecode.offlineMode', "Use local Ollama for AI when offline (FOSS fallback)"),
			tags: ['voicecode']
		},
		'voicecode.ollama.endpoint': {
			type: 'string',
			default: 'http://localhost:11434',
			description: localize('voicecode.ollama.endpoint', "Ollama server endpoint for offline AI"),
			tags: ['voicecode']
		},

		// Voice Control Settings
		'voicecode.enabled': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.enabled', "Enable voice control features"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.wakeWord': {
			type: 'string',
			default: 'Nova',
			description: localize('voicecode.wakeWord', "Wake word for voice activation (default: 'Nova')"),
			enum: ['Nova', 'Code', 'Assistant', 'Computer'],
			tags: ['voicecode']
		},
		'voicecode.voiceCommands.enabled': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.voiceCommands', "Enable voice commands for coding"),
			tags: ['voicecode', 'accessibility']
		},

		// Accessibility Settings
		'voicecode.accessibility.enabled': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.enabled', "Enable all accessibility features (screen reader, audio feedback, braille)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.screenReaderMode': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.screenReader', "Optimize for screen readers (NVDA, JAWS, VoiceOver, TalkBack)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.audioFeedback': {
			type: 'string',
			default: 'verbose',
			description: localize('voicecode.accessibility.audioFeedback', "Audio feedback level for all actions"),
			enum: ['verbose', 'normal', 'minimal', 'off'],
			enumDescriptions: [
				localize('voicecode.audio.verbose', "Maximum audio feedback - announces everything"),
				localize('voicecode.audio.normal', "Standard audio feedback - important events only"),
				localize('voicecode.audio.minimal', "Minimal audio feedback - errors and warnings"),
				localize('voicecode.audio.off', "No audio feedback (screen reader only)")
			],
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.speechRate': {
			type: 'number',
			default: 1.0,
			minimum: 0.5,
			maximum: 2.0,
			description: localize('voicecode.accessibility.speechRate', "Text-to-speech rate (0.5 = slow, 2.0 = fast)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.audioCues.enabled': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.audioCues', "Play audio cues for events (success, error, navigation)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.readOnNavigate': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.readOnNavigate', "Automatically read line when cursor moves"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.describeSymbols': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.describeSymbols', "Describe programming symbols with names (e.g., 'equals equals' for ==)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.announceEditorEvents': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.announceEvents', "Announce editor events (file open, save, errors)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.brailleDisplay': {
			type: 'boolean',
			default: false,
			description: localize('voicecode.accessibility.braille', "Enable braille display support (liblouis)"),
			tags: ['voicecode', 'accessibility']
		},
		'voicecode.accessibility.highContrast': {
			type: 'boolean',
			default: true,
			description: localize('voicecode.accessibility.highContrast', "Use high contrast theme for low vision users"),
			tags: ['voicecode', 'accessibility']
		}
	}
});

export function registerVoiceCodeConfiguration(): void {
	// Configuration is registered above
	console.log('[VoiceCode Nova] Configuration registered');
}
