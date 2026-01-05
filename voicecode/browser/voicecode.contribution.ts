/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Voice Contribution
 *  Voice-first accessibility for blind developers
 *--------------------------------------------------------------------------------------------*/

import { registerAction2, Action2 } from '../../../../platform/actions/common/actions.js';
import { ServicesAccessor } from '../../../../platform/instantiation/common/instantiation.js';
import { KeyMod, KeyCode } from '../../../../base/common/keyCodes.js';
import { localize } from '../../../../nls.js';
import { KeybindingWeight } from '../../../../platform/keybinding/common/keybindingsRegistry.js';
import { IConfigurationService } from '../../../../platform/configuration/common/configuration.js';
import { VoiceService } from '../common/voiceService.js';
import { ICodeEditorService } from '../../../../editor/browser/services/codeEditorService.js';
import { IMarkerService } from '../../../../platform/markers/common/markers.js';
import { IOutputService } from '../../../services/output/common/output.js';
import { IFileService } from '../../../../platform/files/common/files.js';
import { IWorkspaceContextService } from '../../../../platform/workspace/common/workspace.js';
import { VoiceLogger } from '../common/voiceLogger.js';
import { ProjectScaffolder } from '../common/projectScaffolder.js';

// Singleton voice service instance
let voiceServiceInstance: VoiceService | null = null;
let voiceLogger: VoiceLogger | null = null;
let projectScaffolder: ProjectScaffolder | null = null;

function getVoiceService(accessor: ServicesAccessor): VoiceService {
	if (!voiceServiceInstance) {
		const configService = accessor.get(IConfigurationService);
		const outputService = accessor.get(IOutputService);
		const fileService = accessor.get(IFileService);
		const workspaceService = accessor.get(IWorkspaceContextService);

		// Initialize logger
		voiceLogger = new VoiceLogger(outputService);
		voiceLogger.show(); // Show output panel
		voiceLogger.info('VoiceCode Nova initializing...');

		// Initialize scaffolder if workspace is open
		const workspace = workspaceService.getWorkspace();
		if (workspace.folders.length > 0) {
			projectScaffolder = new ProjectScaffolder(fileService, workspace.folders[0].uri);
		}

		// Get configuration
		const config = configService.getValue('voicecode') as any;
		voiceServiceInstance = new VoiceService({
			apiKey: config?.openrouter?.apiKey,
			model: config?.openrouter?.model,
			wakeWord: config?.wakeWord || 'Nova',
			offlineMode: config?.offlineMode || false
		}, voiceLogger, projectScaffolder, accessor);

		voiceLogger.success('VoiceCode Nova ready!');
	}
	return voiceServiceInstance;
}

// Wake word activation
class ActivateVoiceAction extends Action2 {
	static readonly ID = 'voicecode.activate';
	constructor() {
		super({
			id: ActivateVoiceAction.ID,
			title: { value: localize('activateVoice', "Activate Voice"), original: 'Activate Voice' },
			f1: true,
			keybinding: { primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyV, weight: KeybindingWeight.WorkbenchContrib }
		});
	}
	run(accessor: ServicesAccessor): void {
		const voiceService = getVoiceService(accessor);
		voiceService.activate().catch(err => {
			console.error('[VoiceCode] Activation failed:', err);
			if (voiceLogger) voiceLogger.error(`Activation failed: ${err.message}`);
		});
	}
}

// Read current line
class ReadLineAction extends Action2 {
	static readonly ID = 'voicecode.readLine';
	constructor() {
		super({
			id: ReadLineAction.ID,
			title: { value: localize('readLine', "Read Current Line"), original: 'Read Line' },
			f1: true,
			keybinding: { primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyR, weight: KeybindingWeight.WorkbenchContrib }
		});
	}
	run(accessor: ServicesAccessor): void {
		const voiceService = getVoiceService(accessor);
		const editorService = accessor.get(ICodeEditorService);

		const editor = editorService.getActiveCodeEditor();
		if (editor) {
			const position = editor.getPosition();
			if (position) {
				const lineContent = editor.getModel()?.getLineContent(position.lineNumber) || '';
				voiceService.readCurrentLine(lineContent).catch(err => console.error('[VoiceCode] Read failed:', err));
			}
		}
	}
}

// AI Generate code
class AIGenerateAction extends Action2 {
	static readonly ID = 'voicecode.aiGenerate';
	constructor() {
		super({
			id: AIGenerateAction.ID,
			title: { value: localize('aiGenerate', "AI Generate Code"), original: 'AI Generate' },
			f1: true,
			keybinding: { primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyG, weight: KeybindingWeight.WorkbenchContrib }
		});
	}
	run(accessor: ServicesAccessor): void {
		const voiceService = getVoiceService(accessor);
		voiceService.generateCode('code snippet').catch(err => console.error('[VoiceCode] Generation failed:', err));
	}
}

// AI Explain code
class AIExplainAction extends Action2 {
	static readonly ID = 'voicecode.aiExplain';
	constructor() {
		super({
			id: AIExplainAction.ID,
			title: { value: localize('aiExplain', "AI Explain Code"), original: 'AI Explain' },
			f1: true,
			keybinding: { primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyI, weight: KeybindingWeight.WorkbenchContrib }
		});
	}
	run(accessor: ServicesAccessor): void {
		const voiceService = getVoiceService(accessor);
		const editorService = accessor.get(ICodeEditorService);

		const editor = editorService.getActiveCodeEditor();
		if (editor && editor.getModel()) {
			const selection = editor.getSelection();
			const code = selection ? editor.getModel()!.getValueInRange(selection) : editor.getModel()!.getValue();
			voiceService.explainCode(code).catch(err => console.error('[VoiceCode] Explanation failed:', err));
		}
	}
}

// Read errors
class ReadErrorsAction extends Action2 {
	static readonly ID = 'voicecode.readErrors';
	constructor() {
		super({
			id: ReadErrorsAction.ID,
			title: { value: localize('readErrors', "Read All Errors"), original: 'Read Errors' },
			f1: true,
			keybinding: { primary: KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.KeyE, weight: KeybindingWeight.WorkbenchContrib }
		});
	}
	run(accessor: ServicesAccessor): void {
		const voiceService = getVoiceService(accessor);
		const markerService = accessor.get(IMarkerService);
		const editorService = accessor.get(ICodeEditorService);

		const editor = editorService.getActiveCodeEditor();
		if (editor && editor.getModel()) {
			const markers = markerService.read({ resource: editor.getModel()!.uri });
			const errorMessages = markers.map(m => `Line ${m.startLineNumber}: ${m.message}`);
			voiceService.readErrors(errorMessages).catch(err => console.error('[VoiceCode] Read errors failed:', err));
		}
	}
}

// Register all VoiceCode Nova actions
registerAction2(ActivateVoiceAction);
registerAction2(ReadLineAction);
registerAction2(AIGenerateAction);
registerAction2(AIExplainAction);
registerAction2(ReadErrorsAction);

// Register VoiceCode Nova configuration
import { registerVoiceCodeConfiguration } from './voicecodeConfiguration.js';
registerVoiceCodeConfiguration();
