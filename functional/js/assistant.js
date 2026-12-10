/* The AI writing assistant chat. */

(() => {
	const panel = document.getElementById('prompt-form').parentElement;
	const chatLog = document.getElementById('chat-log');
	const notice = document.getElementById('chat-notice');
	const setupLink = document.getElementById('setup-link');
	const modelSelect = document.getElementById('model-select');
	const promptForm = document.getElementById('prompt-form');
	const promptInput = document.getElementById('prompt-input');
	const sendButton = document.getElementById('send-button');

	const MODEL_SETTING = 'ai-model';
	const SAMPLE_MODEL = ''; // the menu value for sample replies

	const conversation = []; // messages so far, each with a role and content
	const replies = []; // the AI responses on the page, with their buttons
	let connectionError = 'Not connected yet.'; // empty once the AI is connected
	let activeRequest = null; // the AbortController while a response is arriving

	/*---- Choosing a model. AiProvider comes from the ai-*.js file that
	       workshop.html loads. Sample replies are always in the menu too. */

	async function loadModels() {
		let models = [];
		try {
			models = await AiProvider.listModels();
			connectionError = '';
		} catch (error) {
			connectionError = error.message;
		}

		modelSelect.replaceChildren(
			...models.map((name) => new Option(name, name)),
			new Option(SampleProvider.menuLabel, SAMPLE_MODEL)
		);
		// Use the saved choice if it is still available, or else the first model.
		const savedModel = Settings.get(MODEL_SETTING);
		if (savedModel === SAMPLE_MODEL || models.includes(savedModel)) {
			modelSelect.value = savedModel;
		}
		modelSelect.disabled = false;
		sendButton.disabled = false;
		updateNotice();
	}

	function isUsingSamples() {
		return modelSelect.value === SAMPLE_MODEL;
	}

	/* Shows a short message while the chat is empty. */
	function updateNotice() {
		const isEmpty = !chatLog.querySelector('.user-message');
		notice.hidden = !isEmpty;
		setupLink.hidden = !isEmpty || !connectionError;
		if (connectionError) {
			notice.textContent = `${connectionError} For now, the chat will answer with sample text.`;
		} else {
			notice.textContent = isUsingSamples() ? SampleProvider.notice : AiProvider.notice;
		}
	}

	function buildInstructions() {
		const script = ScriptEditor.getText();
		return 'You are a writing assistant helping someone write a script for an educational video. '
			+ 'Give concise, practical answers, with wording that can be used directly in the script.\n\n'
			+ (script
				? `Here is their current script:\n\n--- SCRIPT START ---\n${script}\n--- SCRIPT END ---`
				: 'They have not written anything in the script yet.');
	}

	/*---- Chat messages */

	function addUserMessage(text) {
		const message = document.createElement('p');
		message.className = 'user-message';
		message.textContent = text;
		chatLog.append(message);
	}

	function addReply() {
		const message = document.createElement('article');
		message.className = 'assistant-message';

		const author = document.createElement('p');
		author.className = 'message-author';
		author.textContent = 'Writing Assistant';

		const body = document.createElement('div');
		body.className = 'message-body';
		body.textContent = 'Thinking...';

		message.append(author, body);
		chatLog.append(message);
		return { message, body };
	}

	function addError(message, text) {
		const errorText = document.createElement('p');
		errorText.className = 'message-error';
		errorText.textContent = text;
		message.append(errorText);
	}

	function addReplyActions(reply) {
		const actions = document.createElement('div');
		actions.className = 'message-actions';

		reply.copyButton = addButton(actions, () => copyReply(reply));
		reply.insertButton = addButton(actions, () => {
			ScriptEditor.insertBelowCursor(selectedHtml(reply.body) ?? reply.body.innerHTML);
		});
		reply.message.append(actions);
		replies.push(reply);
		updateReplyActions();
	}

	function addButton(container, onClick) {
		const button = document.createElement('button');
		button.type = 'button';
		// Keep the selected text selected when the button is clicked.
		button.addEventListener('mousedown', (event) => event.preventDefault());
		button.addEventListener('click', onClick);
		container.append(button);
		return button;
	}

	/* The buttons act on the selected part of a response, or all of it if none is selected. */
	function updateReplyActions() {
		for (const { body, copyButton, insertButton } of replies) {
			const hasSelection = selectedRange(body) !== null;
			copyButton.textContent = hasSelection ? 'Copy selection' : 'Copy response';
			insertButton.textContent = hasSelection ? 'Insert selection into script' : 'Insert into script';
		}
	}

	/* Returns the part of the user's selection that is inside the element, or null. */
	function selectedRange(element) {
		const selection = document.getSelection();
		if (selection.isCollapsed || !selection.rangeCount || !selection.getRangeAt(0).intersectsNode(element)) {
			return null;
		}
		const range = selection.getRangeAt(0).cloneRange();
		if (!element.contains(range.startContainer)) {
			range.setStart(element, 0);
		}
		if (!element.contains(range.endContainer)) {
			range.setEnd(element, element.childNodes.length);
		}
		return range.toString().trim() ? range : null;
	}

	function selectedHtml(element) {
		const range = selectedRange(element);
		if (!range) {
			return null;
		}
		const container = document.createElement('div');
		container.append(range.cloneContents());
		// List items selected from one list need their list tag back.
		const parentTag = range.commonAncestorContainer.nodeName;
		return /^[UO]L$/.test(parentTag)
			? `<${parentTag}>${container.innerHTML}</${parentTag}>`
			: container.innerHTML;
	}

	async function copyReply({ body, copyButton }) {
		const html = selectedHtml(body);
		const text = html ? document.getSelection().toString() : RichText.toPlainText(body);
		try {
			await navigator.clipboard.write([new ClipboardItem({
				'text/html': new Blob([html ?? body.innerHTML], { type: 'text/html' }),
				'text/plain': new Blob([text], { type: 'text/plain' })
			})]);
			copyButton.textContent = 'Copied';
		} catch (error) {
			console.error('Could not copy:', error);
			copyButton.textContent = 'Copy failed';
		}
		setTimeout(updateReplyActions, 1500);
	}

	/* Runs a function that adds to the chat, then scrolls down to show the new
	   text, unless the user has scrolled up to read something earlier. */
	function updateChat(update, alwaysScroll = false) {
		const isAtBottom = chatLog.scrollHeight - chatLog.scrollTop - chatLog.clientHeight < 60;
		update();
		if (isAtBottom || alwaysScroll) {
			chatLog.scrollTop = chatLog.scrollHeight;
		}
	}

	/*---- Sending a prompt */

	async function sendPrompt(prompt) {
		let reply;
		let replyText = '';
		const isSample = isUsingSamples();
		const provider = isSample ? SampleProvider : AiProvider;
		updateChat(() => {
			addUserMessage(prompt);
			reply = addReply();
			updateNotice();
		}, true);
		conversation.push({ role: 'user', content: prompt });
		setBusy(new AbortController());

		let errorText = '';
		try {
			const response = provider.streamReply({
				model: modelSelect.value,
				messages: [{ role: 'system', content: buildInstructions() }, ...conversation],
				signal: activeRequest.signal
			});
			for await (const text of response) {
				replyText += text;
				updateChat(() => { reply.body.innerHTML = RichText.fromMarkdown(replyText); });
			}
			if (!replyText.trim()) {
				errorText = 'The model sent an empty response.';
			}
		} catch (error) {
			if (error.name === 'AbortError') {
				errorText = 'Stopped.';
			} else if (error instanceof TypeError) {
				errorText = 'Lost the connection to the AI. Please try again.';
			} else {
				errorText = error.message;
			}
		}
		setBusy(null);

		updateChat(() => {
			if (replyText.trim()) {
				if (isSample) {
					conversation.pop(); // keep sample text out of real AI conversations
				} else {
					conversation.push({ role: 'assistant', content: replyText });
				}
				addReplyActions(reply);
			} else {
				// Nothing came back, so forget the prompt and let the user try it again.
				reply.body.remove();
				conversation.pop();
				if (!promptInput.value) {
					promptInput.value = prompt;
					fitPromptInput();
				}
			}
			if (errorText) {
				addError(reply.message, errorText);
			}
		});
	}

	function setBusy(request) {
		activeRequest = request;
		const isBusy = request !== null;
		panel.classList.toggle('is-busy', isBusy);
		chatLog.setAttribute('aria-busy', isBusy);
		sendButton.title = isBusy ? 'Stop' : 'Send';
		sendButton.setAttribute('aria-label', sendButton.title);
	}

	/* Grows the prompt box to fit its text, up to the max-block-size in workshop.css. */
	function fitPromptInput() {
		promptInput.style.height = 'auto';
		const borders = promptInput.offsetHeight - promptInput.clientHeight;
		promptInput.style.height = `${promptInput.scrollHeight + borders}px`;
	}

	/*---- Events */

	promptForm.addEventListener('submit', (event) => {
		event.preventDefault();
		const prompt = promptInput.value.trim();
		if (activeRequest) {
			activeRequest.abort();
		} else if (prompt) {
			promptInput.value = '';
			fitPromptInput();
			sendPrompt(prompt);
		}
	});

	// Enter sends the prompt; Shift+Enter starts a new line.
	promptInput.addEventListener('keydown', (event) => {
		if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
			event.preventDefault();
			if (!activeRequest && !sendButton.disabled) {
				promptForm.requestSubmit();
			}
		}
	});

	promptInput.addEventListener('input', fitPromptInput);
	document.addEventListener('selectionchange', updateReplyActions);

	modelSelect.addEventListener('change', () => {
		Settings.set(MODEL_SETTING, modelSelect.value);
		updateNotice();
	});

	// Check again when the user returns, in case the AI has become available.
	window.addEventListener('focus', () => {
		if (connectionError && !activeRequest) {
			loadModels();
		}
	});

	loadModels();
})();
