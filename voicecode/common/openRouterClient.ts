/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - OpenRouter AI Client
 *  AI code generation and explanation
 *--------------------------------------------------------------------------------------------*/

export interface IAIConfig {
	apiKey: string;
	model: string;
	localFallback: boolean;
}

export interface IAIClient {
	generateCode(prompt: string, context?: string): Promise<string>;
	explainCode(code: string): Promise<string>;
	fixCode(code: string, error: string): Promise<string>;
	refactorCode(code: string): Promise<string>;
}

export class OpenRouterClient implements IAIClient {
	private apiKey: string;
	private model = 'qwen/qwen-2.5-72b-instruct'; // Best free model
	private baseUrl = 'https://openrouter.ai/api/v1';
	private useLocal = false;

	constructor(config?: Partial<IAIConfig>) {
		this.apiKey = config?.apiKey || process.env.OPENROUTER_API_KEY || '';
		if (config?.model) this.model = config.model;
		if (config?.localFallback) this.useLocal = true;
		console.log(`[OpenRouter] Using model: ${this.model}`);
	}

	async generateCode(prompt: string, context = ''): Promise<string> {
		const systemPrompt = 'Generate clean code. Output only code, no explanations.';
		const fullPrompt = context ? `Context:\n${context}\n\nRequest: ${prompt}` : prompt;
		return this.chat(systemPrompt, fullPrompt);
	}

	async explainCode(code: string): Promise<string> {
		return this.chat('Explain this code in simple terms for a blind developer.', code);
	}

	async fixCode(code: string, error: string): Promise<string> {
		return this.chat('Fix this code. Return only corrected code.', `Code:\n${code}\n\nError:\n${error}`);
	}

	async refactorCode(code: string): Promise<string> {
		return this.chat('Refactor for readability. Return only refactored code.', code);
	}

	async createFile(fileName: string, description: string, language?: string): Promise<string> {
		const langHint = language ? ` in ${language}` : '';
		const systemPrompt = `Generate a complete, production-ready file${langHint}. Include all necessary imports, proper structure, and comments. Output ONLY the code, no explanations.`;
		const userPrompt = `Create ${fileName}: ${description}`;
		return this.chat(systemPrompt, userPrompt);
	}

	async scaffoldProject(projectType: string, projectName: string): Promise<Record<string, string>> {
		const systemPrompt = 'Generate a complete project structure. Return as JSON with file paths as keys and content as values. Include package.json, README, and all necessary files.';
		const userPrompt = `Create a ${projectType} project called ${projectName}`;
		const response = await this.chat(systemPrompt, userPrompt);
		try {
			return JSON.parse(response);
		} catch {
			// If not JSON, return a single index file
			return { [`${projectName}/index.js`]: response };
		}
	}

	private async chat(system: string, user: string): Promise<string> {
		if (!this.apiKey || this.useLocal) {
			return this.localChat(system, user);
		}

		const response = await fetch(`${this.baseUrl}/chat/completions`, {
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${this.apiKey}`,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				model: this.model,
				messages: [
					{ role: 'system', content: system },
					{ role: 'user', content: user }
				]
			})
		});

		const data = await response.json();
		return data.choices?.[0]?.message?.content || 'AI response unavailable';
	}

	private async localChat(system: string, user: string): Promise<string> {
		try {
			const response = await fetch('http://localhost:11434/api/generate', {
				method: 'POST',
				body: JSON.stringify({ model: 'codellama', prompt: `${system}\n\n${user}` })
			});
			const data = await response.json();
			return data.response || 'Local AI unavailable';
		} catch {
			return 'AI unavailable. Check connection.';
		}
	}
}
