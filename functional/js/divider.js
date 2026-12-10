/* The divider between the script editor and the AI assistant. */

(() => {
	const workspace = document.getElementById('workspace');
	const divider = document.getElementById('workspace-divider');
	const MIN_PERCENT = Number(divider.getAttribute('aria-valuemin'));
	const MAX_PERCENT = Number(divider.getAttribute('aria-valuemax'));
	const DEFAULT_PERCENT = 50;
	const KEYBOARD_STEP = 2;

	let editorPercent = DEFAULT_PERCENT;

	function resize(percent) {
		editorPercent = Math.min(MAX_PERCENT, Math.max(MIN_PERCENT, percent));
		workspace.style.setProperty('--editor-size', `${editorPercent}fr`);
		workspace.style.setProperty('--assistant-size', `${100 - editorPercent}fr`);
		divider.setAttribute('aria-valuenow', Math.round(editorPercent));
	}

	divider.addEventListener('pointerdown', (event) => {
		divider.setPointerCapture(event.pointerId);
	});

	divider.addEventListener('pointermove', (event) => {
		if (divider.hasPointerCapture(event.pointerId)) {
			const { top, height } = workspace.getBoundingClientRect();
			resize((event.clientY - top) / height * 100);
		}
	});

	divider.addEventListener('dblclick', () => resize(DEFAULT_PERCENT));

	divider.addEventListener('keydown', (event) => {
		const positions = {
			ArrowUp: editorPercent - KEYBOARD_STEP,
			ArrowDown: editorPercent + KEYBOARD_STEP,
			Home: MIN_PERCENT,
			End: MAX_PERCENT
		};
		if (event.key in positions) {
			event.preventDefault();
			resize(positions[event.key]);
		}
	});
})();
