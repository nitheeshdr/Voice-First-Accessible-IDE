/*---------------------------------------------------------------------------------------------
 *  VoiceCode Nova - Project Scaffolder
 *  Creates project structures from voice commands
 *--------------------------------------------------------------------------------------------*/

import { IFileService } from '../../../../platform/files/common/files.js';
import { URI } from '../../../../base/common/uri.js';
import { VSBuffer } from '../../../../base/common/buffer.js';

export interface IProjectTemplate {
	name: string;
	files: Record<string, string>;
}

export class ProjectScaffolder {
	constructor(
		private fileService: IFileService,
		private workspaceRoot: URI
	) { }

	async createReactApp(appName: string): Promise<void> {
		const projectPath = URI.joinPath(this.workspaceRoot, appName);

		const template: IProjectTemplate = {
			name: appName,
			files: {
				'package.json': JSON.stringify({
					name: appName,
					version: '1.0.0',
					scripts: {
						dev: 'vite',
						build: 'vite build'
					},
					dependencies: {
						react: '^18.2.0',
						'react-dom': '^18.2.0'
					},
					devDependencies: {
						'@types/react': '^18.2.0',
						'@types/react-dom': '^18.2.0',
						'@vitejs/plugin-react': '^4.0.0',
						vite: '^4.0.0'
					}
				}, null, 2),
				'index.html': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${appName}</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>`,
				'src/main.tsx': `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`,
				'src/App.tsx': `import React from 'react'

function App() {
  return (
    <div className="App">
      <h1>Welcome to ${appName}</h1>
      <p>Created with VoiceCode Nova voice commands!</p>
    </div>
  )
}

export default App`,
				'src/index.css': `body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.App {
  text-align: center;
  background: white;
  padding: 3rem;
  border-radius: 12px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
}

h1 {
  color: #667eea;
  margin: 0 0 1rem 0;
}`,
				'vite.config.ts': `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
})`,
				'tsconfig.json': JSON.stringify({
					compilerOptions: {
						target: 'ES2020',
						lib: ['ES2020', 'DOM', 'DOM.Iterable'],
						jsx: 'react-jsx',
						module: 'ESNext',
						moduleResolution: 'bundler',
						strict: true,
						esModuleInterop: true
					},
					include: ['src']
				}, null, 2),
				'README.md': `# ${appName}

Created with VoiceCode Nova voice commands!

## Get Started

\`\`\`bash
npm install
npm run dev
\`\`\`
`
			}
		};

		await this.createProjectFromTemplate(projectPath, template);
	}

	async createNodeApp(appName: string): Promise<void> {
		const projectPath = URI.joinPath(this.workspaceRoot, appName);

		const template: IProjectTemplate = {
			name: appName,
			files: {
				'package.json': JSON.stringify({
					name: appName,
					version: '1.0.0',
					main: 'index.js',
					scripts: {
						start: 'node index.js',
						dev: 'nodemon index.js'
					},
					dependencies: {
						express: '^4.18.2'
					},
					devDependencies: {
						nodemon: '^3.0.0'
					}
				}, null, 2),
				'index.js': `const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to ${appName}! Created with VoiceCode Nova.' });
});

app.listen(PORT, () => {
  console.log(\`Server running on port \${PORT}\`);
});`,
				'README.md': `# ${appName}

Node.js API created with VoiceCode Nova voice commands!

## Get Started

\`\`\`bash
npm install
npm start
\`\`\`
`
			}
		};

		await this.createProjectFromTemplate(projectPath, template);
	}

	private async createProjectFromTemplate(projectPath: URI, template: IProjectTemplate): Promise<void> {
		// Create project directory
		await this.fileService.createFolder(projectPath);

		// Create all files
		for (const [relativePath, content] of Object.entries(template.files)) {
			const filePath = URI.joinPath(projectPath, relativePath);

			// Create parent directories if needed
			const dirPath = URI.joinPath(filePath, '..');
			await this.fileService.createFolder(dirPath);

			// Write file
			await this.fileService.writeFile(filePath, VSBuffer.fromString(content));
		}
	}

	async createFile(fileName: string, content: string): Promise<URI> {
		const filePath = URI.joinPath(this.workspaceRoot, fileName);
		await this.fileService.writeFile(filePath, VSBuffer.fromString(content));
		return filePath;
	}
}
