/* The script editor: formatting, word count, saving, and downloading.

   Formatting uses document.execCommand(). It is officially deprecated, but every
   major browser supports it, and it keeps the browser's built-in undo working. */

const ScriptEditor = (() => {
	const DOCUMENT_ID = 'current-script'; // one script for now; projects can add more
	const AUTOSAVE_DELAY = 800; // milliseconds after the last change

	const editor = document.getElementById('script-editor');
	const saveStatus = document.getElementById('save-status');
	const wordCount = document.getElementById('word-count');
	const toolbarButtons = document.querySelectorAll('.editor-toolbar [data-command]');

	let lastRange = null; // where the cursor was most recently in the script
	let canSave = false; // stays false if the saved script could not be loaded
	let hasUnsavedChanges = false;
	let autosaveTimer = null;
	let isDraggingWithinEditor = false;

	/*---- Cursor position */

	function rememberCursor() {
		const selection = document.getSelection();
		if (selection.rangeCount && editor.contains(selection.getRangeAt(0).commonAncestorContainer)) {
			lastRange = selection.getRangeAt(0).cloneRange();
			updateToolbar();
		}
	}

	/* Puts the cursor back where it was, or at the end of the script. */
	function focusEditor() {
		if (document.activeElement === editor) {
			return;
		}
		let range = lastRange;
		if (!range || !editor.contains(range.commonAncestorContainer)) {
			range = document.createRange();
			range.selectNodeContents(editor.lastElementChild ?? editor);
			range.collapse(false);
		}
		editor.focus();
		setCursor(range);
	}

	function setCursor(range) {
		const selection = document.getSelection();
		selection.removeAllRanges();
		selection.addRange(range);
	}

	/* Returns the paragraph, heading, or list that the cursor is in. */
	function currentBlock() {
		let node = document.getSelection().anchorNode;
		while (node && node.parentNode !== editor) {
			node = node.parentNode;
		}
		return node;
	}

	function isCursorInList() {
		const node = document.getSelection().anchorNode;
		const element = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;
		return Boolean(element?.closest('.editor-content li'));
	}

	/*---- Formatting */

	function runCommand(command) {
		focusEditor();
		if (command === 'heading') {
			const isHeading = document.queryCommandValue('formatBlock') === 'h3';
			document.execCommand('formatBlock', false, isHeading ? 'p' : 'h3');
		} else {
			document.execCommand(command);
		}
		updateToolbar();
	}

	function updateToolbar() {
		for (const button of toolbarButtons) {
			if (button.hasAttribute('aria-pressed')) {
				const command = button.dataset.command;
				const isActive = command === 'heading'
					? document.queryCommandValue('formatBlock') === 'h3'
					: document.queryCommandState(command);
				button.setAttribute('aria-pressed', isActive);
			}
		}
	}

	/*---- Adding content */

	function insertAtCursor(html, plainText) {
		const cleanHtml = html ? RichText.clean(html) : '';
		if (cleanHtml) {
			document.execCommand('insertHTML', false, cleanHtml);
		} else if (/\n/.test(plainText.trim())) {
			document.execCommand('insertHTML', false, RichText.fromPlainText(plainText));
		} else {
			document.execCommand('insertText', false, plainText);
		}
	}

	/* Adds HTML on a new line below the cursor's paragraph. Used by the AI assistant. */
	function insertBelowCursor(html) {
		focusEditor();
		const block = currentBlock() ?? editor.lastElementChild ?? editor;
		const range = document.createRange();
		range.selectNodeContents(block);
		range.collapse(false);
		setCursor(range);

		if (block.textContent.trim()) {
			document.execCommand('insertParagraph');
			// In a list, the first new line is another list item; a second one leaves the list.
			if (isCursorInList()) {
				document.execCommand('insertParagraph');
			}
		}
		document.execCommand('insertHTML', false, RichText.clean(html));
		currentBlock()?.scrollIntoView?.({ block: 'nearest' });
	}

	/*---- Word count and saving */

	function updateCounts() {
		const words = editor.innerText.match(/\S*[\p{L}\p{N}]\S*/gu) ?? [];
		wordCount.textContent = words.length.toLocaleString();
		const isEmpty = !editor.textContent.trim() && !editor.querySelector('li, h3');
		editor.classList.toggle('is-empty', isEmpty);
	}

	function handleChange(event) {
		// After everything is deleted, start again with a normal paragraph.
		if (event.inputType?.startsWith('delete') && !editor.textContent.trim()
			&& !editor.querySelector('p, li')) {
			document.execCommand('formatBlock', false, 'p');
		}
		updateCounts();
		updateToolbar();

		if (canSave) {
			hasUnsavedChanges = true;
			saveStatus.textContent = 'Unsaved changes';
			clearTimeout(autosaveTimer);
			autosaveTimer = setTimeout(save, AUTOSAVE_DELAY);
		}
	}

	async function save() {
		clearTimeout(autosaveTimer);
		if (!canSave) {
			return;
		}
		hasUnsavedChanges = false;
		try {
			await ScriptStorage.save({
				id: DOCUMENT_ID,
				content: RichText.clean(editor.innerHTML),
				updated: Date.now()
			});
			if (!hasUnsavedChanges) {
				saveStatus.textContent = 'Saved in this browser';
			}
		} catch (error) {
			console.error('Could not save the script:', error);
			hasUnsavedChanges = true;
			saveStatus.textContent = 'Could not save. Download a copy to keep your work.';
		}
	}

	async function load() {
		let content = '';
		try {
			const saved = await ScriptStorage.load(DOCUMENT_ID);
			content = saved?.content ?? '';
			canSave = true;
			saveStatus.textContent = saved ? 'Saved in this browser' : 'Script editor';
		} catch (error) {
			// Saving stays off so that a blank page cannot replace the stored script.
			console.error('Could not load the script:', error);
			saveStatus.textContent = 'Saving is unavailable. Download a copy to keep your work.';
		}
		editor.innerHTML = RichText.clean(content) || '<p><br></p>';
		editor.contentEditable = 'true';
		updateCounts();
	}

	/*---- Downloading */

	function getText() {
		return RichText.toPlainText(editor);
	}

	function download() {
		const text = getText();
		const firstLine = text.split('\n')[0];
		const fileName = firstLine.replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60).trim() || 'script';

		const link = document.createElement('a');
		link.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
		link.download = `${fileName}.txt`;
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 1000);
	}

	/*---- Events */

	for (const button of toolbarButtons) {
		// Keep the selected text selected when a toolbar button is clicked.
		button.addEventListener('mousedown', (event) => event.preventDefault());
		button.addEventListener('click', () => runCommand(button.dataset.command));
	}

	editor.addEventListener('input', handleChange);
	document.addEventListener('selectionchange', rememberCursor);

	editor.addEventListener('paste', (event) => {
		event.preventDefault();
		insertAtCursor(event.clipboardData.getData('text/html'), event.clipboardData.getData('text/plain'));
	});

	// Text dragged in from elsewhere, such as an AI response, is cleaned like a paste.
	editor.addEventListener('dragstart', () => { isDraggingWithinEditor = true; });
	editor.addEventListener('dragend', () => { isDraggingWithinEditor = false; });
	editor.addEventListener('drop', (event) => {
		if (isDraggingWithinEditor) {
			return;
		}
		event.preventDefault();
		const position = document.caretPositionFromPoint?.(event.clientX, event.clientY);
		editor.focus();
		if (position && editor.contains(position.offsetNode)) {
			const range = document.createRange();
			range.setStart(position.offsetNode, position.offset);
			setCursor(range);
		}
		insertAtCursor(event.dataTransfer.getData('text/html'), event.dataTransfer.getData('text/plain'));
	});

	document.getElementById('save-button').addEventListener('click', save);
	document.getElementById('download-button').addEventListener('click', download);

	document.addEventListener('keydown', (event) => {
		if ((event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === 's') {
			event.preventDefault();
			save();
		}
	});

	// Save right away when the user leaves the page or switches tabs.
	document.addEventListener('visibilitychange', () => {
		if (document.visibilityState === 'hidden' && hasUnsavedChanges) {
			save();
		}
	});

	document.execCommand('defaultParagraphSeparator', false, 'p');
	load();

	return { getText, insertBelowCursor };
})();
