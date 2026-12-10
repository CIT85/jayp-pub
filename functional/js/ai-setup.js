/* The Ollama connection form on the AI Setup page. */

(() => {
	const form = document.getElementById('ollama-form');
	const addressInput = document.getElementById('ollama-endpoint');
	const status = document.getElementById('ollama-status');
	const connectButton = form.querySelector('button');

	form.addEventListener('submit', async (event) => {
		event.preventDefault();
		connectButton.disabled = true;
		status.textContent = 'Connecting...';
		try {
			addressInput.value = AiProvider.setEndpoint(addressInput.value);
			const models = await AiProvider.listModels();
			const label = models.length === 1 ? 'model' : 'models';
			status.textContent = `Connected. Found ${models.length} ${label}: ${models.join(', ')}. `
				+ 'You can now choose one in the Workshop.';
		} catch (error) {
			status.textContent = error.message;
		}
		connectButton.disabled = false;
	});

	addressInput.value = AiProvider.getEndpoint();
})();
