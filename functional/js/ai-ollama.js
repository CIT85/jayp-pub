/* Connects the AI assistant to models running in Ollama.

   To support another AI service, write a file that defines AiProvider with the
   same notice, listModels(), and streamReply(), and load it in workshop.html. */

const AiProvider = (() => {
	const DEFAULT_ENDPOINT = 'http://localhost:11434';
	const ENDPOINT_SETTING = 'ollama-endpoint';
	const CONNECT_TIMEOUT = 5000; // milliseconds

	const notice = 'Ask for ideas, revisions, or feedback. The assistant can see your current script.';

	/*---- Ollama's address */

	function getEndpoint() {
		return Settings.get(ENDPOINT_SETTING) ?? DEFAULT_ENDPOINT;
	}

	/* Saves the address and returns it in its tidied form. */
	function setEndpoint(address) {
		const endpoint = tidyEndpoint(address);
		Settings.set(ENDPOINT_SETTING, endpoint);
		return endpoint;
	}

	/* Accepts an address the way people tend to type or paste it, such as
	   "localhost:11434" or "http://localhost:11434/api/". */
	function tidyEndpoint(address) {
		const text = address.trim();
		if (!text) {
			return DEFAULT_ENDPOINT;
		}
		const url = URL.parse(/^[a-z]+:\/\//i.test(text) ? text : `http://${text}`);
		if (text.includes(' ') || !url || !/^https?:$/.test(url.protocol)) {
			throw new Error(`That address is not valid. It should look like ${DEFAULT_ENDPOINT}`);
		}
		const path = url.pathname.replace(/\/(api|v1)(\/.*)?$/, '').replace(/\/+$/, '');
		return url.origin + path;
	}

	/*---- Talking to Ollama */

	/* Returns the names of the installed models. */
	async function listModels() {
		const endpoint = getEndpoint();
		let response;
		try {
			response = await fetch(`${endpoint}/api/tags`, { signal: AbortSignal.timeout(CONNECT_TIMEOUT) });
		} catch {
			throw new Error(await explainFailure(endpoint));
		}
		const data = await response.json().catch(() => null);
		if (!response.ok || !Array.isArray(data?.models)) {
			throw new Error(`Something responded at ${endpoint}, but it does not appear to be Ollama.`);
		}
		if (!data.models.length) {
			throw new Error('Connected to Ollama, but it has no models yet. Follow the Ollama Setup Guide to download one.');
		}
		return data.models.map(({ name }) => name);
	}

	/* Browsers do not say why a request failed, so work out the likely reason. */
	async function explainFailure(endpoint) {
		if (location.protocol === 'file:') {
			return 'To use Ollama, open this site through a local web server, such as Live Server in VS Code.';
		}
		try {
			// A "no-cors" request succeeds even if Ollama refuses to share data with this site.
			await fetch(endpoint, { mode: 'no-cors', signal: AbortSignal.timeout(CONNECT_TIMEOUT) });
		} catch {
			return `Could not reach Ollama at ${endpoint}. Make sure it is running.`;
		}
		return `Ollama is running, but it does not allow requests from this site yet. Add ${location.origin} `
			+ 'to its OLLAMA_ORIGINS setting, then restart it.';
	}

	/* Sends the conversation and yields each piece of the reply as it arrives. */
	async function* streamReply({ model, messages, signal }) {
		const response = await fetch(`${getEndpoint()}/api/chat`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ model, messages, stream: true }),
			signal
		});
		if (!response.ok) {
			const details = await response.json().catch(() => null);
			throw new Error(details?.error ?? `Ollama returned status ${response.status}.`);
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

	return { notice, getEndpoint, setEndpoint, listModels, streamReply };
})();
