/* Sample replies, so the chat can be tried without a real AI model. */

const SampleProvider = (() => {
	const WORD_DELAY = 35; // milliseconds between words

	const menuLabel = 'Sample replies (no AI)';
	const notice = 'The chat will answer with sample text so you can try it out without an AI.';
	let replyCount = 0;

	async function* streamReply({ messages, signal }) {
		const prompt = messages.at(-1).content;
		const reply = replyCount % 2 === 0 ? shortReply(prompt) : longReply();
		replyCount += 1;

		// Split before each space so that the text arrives one word at a time.
		for (const word of reply.split(/(?= )/)) {
			await new Promise((resolve) => setTimeout(resolve, WORD_DELAY));
			signal.throwIfAborted();
			yield word;
		}
	}

	/* Replies alternate between a short one and one long enough to scroll. */
	function shortReply(prompt) {
		return `This is a **sample reply**, not a real answer to "${prompt}"\n\n`
			+ 'Try selecting part of this text, then copying or inserting it:\n\n'
			+ '*"This sentence is in italics, like a suggested line of narration."*\n\n'
			+ '- First sample point\n- Second sample point\n- Third sample point';
	}

	function longReply() {
		const steps = Array.from({ length: 12 }, (_, index) =>
			`${index + 1}. Sample step ${index + 1}, with enough words to look like a real suggestion.`);
		return `## Sample heading\n\nThis is a longer **sample reply** for testing how the chat scrolls.\n\n${steps.join('\n')}`;
	}

	return { menuLabel, notice, streamReply };
})();
