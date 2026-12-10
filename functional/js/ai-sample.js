/* A stand-in for a real AI, so the chat can be tested before one is connected.

   To connect a real AI, write another file that defines AiProvider with the same
   three parts, and load it in workshop.html instead of this one:
     notice         text shown in the empty chat
     listModels()   returns the names for the model menu
     streamReply()  yields the reply, one piece of text at a time */

const AiProvider = (() => {
	const WORD_DELAY = 35; // milliseconds between words

	const notice = 'No AI is connected yet. The chat will answer with sample text so you can try it out.';
	let replyCount = 0;

	async function listModels() {
		return ['Sample replies (no AI)'];
	}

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

	return { notice, listModels, streamReply };
})();
