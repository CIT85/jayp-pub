/* Connects the AI assistant to a model running locally in Ollama.

   NOT IN USE YET: workshop.html loads ai-sample.js instead. See that file for
   how to switch. */

const AiProvider = (() => {
	const OLLAMA_URL = 'http://localhost:11434';

	const notice = 'Ask for ideas, revisions, or feedback. The assistant can see your current script.';

	async function listModels() {
		let response;
		try {
			response = await fetch(`${OLLAMA_URL}/api/tags`);
		} catch {
			// Ollama also refuses requests from a page that was opened directly as a file.
			throw new Error(location.protocol === 'file:'
				? 'To use Ollama, open this site through a local web server, such as Live Server in VS Code.'
				: 'Could not reach Ollama. Make sure it is running on this computer.');
		}
		if (!response.ok) {
			throw new Error(`Ollama returned status ${response.status}.`);
		}
		const { models } = await response.json();
		if (!models.length) {
			throw new Error('Ollama is running, but it has no models installed yet.');
		}
		return models.map(({ name }) => name);
	}

	async function* streamReply({ model, messages, signal }) {
		const response = await fetch(`${OLLAMA_URL}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ model, messages, stream: true }),
			signal
		});
		if (!response.ok) {
			const details = await response.json().catch(() => ({}));
			throw new Error(details.error ?? `Ollama returned status ${response.status}.`);
		}

		// Ollama sends one JSON object per line.
		const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
		let buffer = '';
		while (true) {
			const { value, done } = await reader.read();
			if (done) {
				return;
			}
			buffer += value;
			const lines = buffer.split('\n');
			buffer = lines.pop(); // the last line may be incomplete
			for (const line of lines) {
				if (!line.trim()) {
					continue;
				}
				const data = JSON.parse(line);
				if (data.error) {
					throw new Error(data.error);
				}
				if (data.message?.content) {
					yield data.message.content;
				}
			}
		}
	}

	return { notice, listModels, streamReply };
})();
