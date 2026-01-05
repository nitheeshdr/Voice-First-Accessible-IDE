/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Command Parser
 *  Parses voice input into executable commands
 *--------------------------------------------------------------------------------------------*/

export interface IParsedCommand {
	command: string;
	args: string[];
	originalText: string;
}

export class CommandParser {
	private patterns: Array<{ pattern: RegExp; command: string; extract?: number[] }> = [
		// File operations - enhanced for blind developers
		{ pattern: /^(open|show|go to)?\s*file\s+(.+)$/i, command: 'openFile', extract: [2] },
		{ pattern: /^(create|new|make)\s+(a\s+)?file\s+(called\s+)?(.+)$/i, command: 'createFile', extract: [4] },
		{ pattern: /^(create|new|make)\s+(a\s+)?(folder|directory)\s+(called\s+)?(.+)$/i, command: 'createFolder', extract: [5] },
		{ pattern: /^delete\s+(file|folder)\s+(.+)$/i, command: 'deleteFile', extract: [2] },
		{ pattern: /^rename\s+(file|folder)?\s*(this|current)?\s*to\s+(.+)$/i, command: 'renameFile', extract: [3] },
		{ pattern: /^save(\s+file)?$/i, command: 'save' },
		{ pattern: /^close(\s+file)?$/i, command: 'close' },

		// Navigation - audio-friendly
		{ pattern: /^go\s+to\s+line\s+(\d+)$/i, command: 'goToLine', extract: [1] },
		{ pattern: /^(go\s+to\s+)?(top|start|beginning)(\s+of\s+file)?$/i, command: 'goToTop' },
		{ pattern: /^(go\s+to\s+)?(bottom|end)(\s+of\s+file)?$/i, command: 'goToBottom' },
		{ pattern: /^(go\s+to\s+)?(next|previous)\s+(function|method|class)$/i, command: 'navigateFunction', extract: [2] },
		{ pattern: /^(go\s+to\s+)?definition$/i, command: 'goToDefinition' },
		{ pattern: /^(find|search\s+for)\s+references$/i, command: 'findReferences' },

		// Reading - for blind accessibility
		{ pattern: /^read(\s+current)?\s+line$/i, command: 'readLine' },
		{ pattern: /^read\s+selection$/i, command: 'readSelection' },
		{ pattern: /^read\s+(all\s+)?errors?$/i, command: 'readErrors' },
		{ pattern: /^read\s+(all\s+)?warnings?$/i, command: 'readWarnings' },
		{ pattern: /^describe\s+(this\s+)?(file|function|class|project)$/i, command: 'describe', extract: [2] },
		{ pattern: /^what(\s+is|'s)\s+this$/i, command: 'describeContext' },
		{ pattern: /^where\s+am\s+i$/i, command: 'describeLocation' },

		// AI - Code Generation
		{ pattern: /^(generate|create|write)\s+(a\s+)?(.+)(\s+component|\s+function|\s+class)?$/i, command: 'aiGenerate', extract: [3] },
		{ pattern: /^generate\s+code\s+(for|to)\s+(.+)$/i, command: 'aiGenerate', extract: [2] },
		{ pattern: /^explain(\s+this)?(\s+code)?$/i, command: 'aiExplain' },
		{ pattern: /^(fix|correct)\s+(this\s+)?(error|bug|problem)$/i, command: 'aiFix' },
		{ pattern: /^refactor(\s+this)?(\s+code)?$/i, command: 'aiRefactor' },
		{ pattern: /^add\s+(comments?|documentation)$/i, command: 'aiDocument' },

		// Project Scaffolding
		{ pattern: /^(create|scaffold)\s+(a\s+)?(react|vue|angular|svelte)\s+(app|project)\s+(called\s+)?(.+)$/i, command: 'scaffoldReactProject', extract: [6] },
		{ pattern: /^(create|scaffold)\s+(a\s+)?(node|nodejs|express)\s+(app|project|api)\s+(called\s+)?(.+)$/i, command: 'scaffoldNodeProject', extract: [6] },
		{ pattern: /^(create|scaffold)\s+(a\s+)?python\s+(app|project)\s+(called\s+)?(.+)$/i, command: 'scaffoldPythonProject', extract: [5] },
		{ pattern: /^(create|scaffold)\s+(a\s+)?(typescript\s+)?library\s+(called\s+)?(.+)$/i, command: 'scaffoldLibrary', extract: [5] },

		// Git - audio-friendly
		{ pattern: /^git\s+status$/i, command: 'gitStatus' },
		{ pattern: /^git\s+diff$/i, command: 'gitDiff' },
		{ pattern: /^(git\s+)?commit(\s+with\s+message)?\s+(.+)$/i, command: 'gitCommit', extract: [3] },
		{ pattern: /^(git\s+)?push$/i, command: 'gitPush' },
		{ pattern: /^(git\s+)?pull$/i, command: 'gitPull' },

		// Editing
		{ pattern: /^undo$/i, command: 'undo' },
		{ pattern: /^redo$/i, command: 'redo' },
		{ pattern: /^(find|search)\s+(for\s+)?(.+)$/i, command: 'search', extract: [3] },
		{ pattern: /^replace\s+(.+)\s+with\s+(.+)$/i, command: 'replace', extract: [1, 2] },
		{ pattern: /^format(\s+file)?$/i, command: 'format' },

		// Debug - for blind accessibility
		{ pattern: /^(set|toggle)\s+breakpoint$/i, command: 'toggleBreakpoint' },
		{ pattern: /^(start|run)\s+(debugging|debug)$/i, command: 'startDebug' },
		{ pattern: /^(stop|end)\s+(debugging|debug)$/i, command: 'stopDebug' },
		{ pattern: /^(step\s+)?(over|into|out)$/i, command: 'debugStep', extract: [2] },

		// System
		{ pattern: /^(run|execute|start)(\s+program)?$/i, command: 'run' },
		{ pattern: /^(stop|terminate)$/i, command: 'stop' },
		{ pattern: /^help$/i, command: 'help' },
		{ pattern: /^what\s+can\s+you\s+do$/i, command: 'help' }
	];

	parse(text: string): IParsedCommand {
		const cleaned = text.trim().toLowerCase();

		for (const { pattern, command, extract } of this.patterns) {
			const match = cleaned.match(pattern);
			if (match) {
				return {
					command,
					args: extract ? extract.map(i => match[i] || '') : [],
					originalText: text
				};
			}
		}

		return { command: 'unknown', args: [text], originalText: text };
	}
}
