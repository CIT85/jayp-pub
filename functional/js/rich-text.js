/* Formatting helpers shared by the script editor and the AI assistant. */

const RichText = (() => {
	// The only tags allowed in a script. Any other tag is removed but its text is kept.
	const ALLOWED_TAGS = {
		P: 'p', BR: 'br', UL: 'ul', OL: 'ol', LI: 'li',
		B: 'strong', STRONG: 'strong', I: 'em', EM: 'em',
		H1: 'h3', H2: 'h3', H3: 'h3', H4: 'h3', H5: 'h3', H6: 'h3'
	};
	// These are removed along with everything inside them.
	const DROPPED_TAGS = ['SCRIPT', 'STYLE', 'TEMPLATE', 'TITLE', 'NOSCRIPT', 'IFRAME', 'OBJECT', 'SVG'];
	const BLOCK_SELECTOR = 'p, div, ul, ol, li, h1, h2, h3, h4, h5, h6, table, blockquote, pre, section, article';

	/* Reduces any HTML to the simple, safe formatting that scripts support. */
	function clean(html) {
		const source = new DOMParser().parseFromString(html, 'text/html').body;
		const result = document.createElement('div');
		copyAllowed(source, result);
		// Browsers put new lists inside a <p>, which leaves empty paragraphs around
		// them when parsed. Intentional blank lines contain a <br>, so they are kept.
		result.querySelectorAll('p:empty').forEach((paragraph) => paragraph.remove());
		return result.innerHTML;
	}

	function copyAllowed(source, target) {
		for (const node of source.childNodes) {
			if (node.nodeType === Node.TEXT_NODE) {
				target.append(node.data);
			} else if (node.nodeType === Node.ELEMENT_NODE) {
				const tagName = node.tagName.toUpperCase();
				if (DROPPED_TAGS.includes(tagName)) {
					continue;
				}
				const allowedTag = chooseTag(node, tagName);
				if (allowedTag) {
					const copy = document.createElement(allowedTag);
					if (allowedTag === 'ol' && node.start > 1) {
						copy.start = node.start;
					}
					copyAllowed(node, copy);
					target.append(copy);
				} else {
					copyAllowed(node, target);
				}
			}
		}
	}

	function chooseTag(element, tagName) {
		// A <div> holding only text is really a paragraph.
		if (tagName === 'DIV') {
			return element.querySelector(BLOCK_SELECTOR) ? null : 'p';
		}
		// Google Docs wraps everything it copies in a <b> that is not actually bold.
		if (tagName === 'B' && element.style.fontWeight === 'normal') {
			return null;
		}
		return ALLOWED_TAGS[tagName];
	}

	function escapeHtml(text) {
		return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
	}

	/* Turns plain text into HTML, with one paragraph per line. */
	function fromPlainText(text) {
		return text.split(/\r?\n/)
			.filter((line) => line.trim())
			.map((line) => `<p>${escapeHtml(line)}</p>`)
			.join('');
	}

	/* Turns the Markdown that AI models usually write into HTML. Covers headings,
	   bold, italic, and lists. The text is escaped first, so any HTML in an AI
	   response is shown as text rather than run. */
	function fromMarkdown(markdown) {
		const html = [];
		let openBlock = null; // 'p', 'ul', 'ol', or null

		function closeBlock() {
			if (openBlock) {
				html.push(`</${openBlock}>`);
				openBlock = null;
			}
		}

		for (const rawLine of markdown.split(/\r?\n/)) {
			const line = rawLine.trim().replace(/^>\s?/, '');
			const heading = line.match(/^#{1,6}\s+(.*)/);
			const bullet = line.match(/^[-*•]\s+(.*)/);
			const numbered = line.match(/^(\d+)[.)]\s+(.*)/);

			if (/^([-*_])(\s*\1){2,}$/.test(line) || line.startsWith('```')) {
				closeBlock(); // horizontal rule or code fence
			} else if (heading) {
				closeBlock();
				html.push(`<h3>${formatInline(heading[1])}</h3>`);
			} else if (bullet) {
				if (openBlock !== 'ul') {
					closeBlock();
					html.push('<ul>');
					openBlock = 'ul';
				}
				html.push(`<li>${formatInline(bullet[1])}</li>`);
			} else if (numbered) {
				if (openBlock !== 'ol') {
					closeBlock();
					html.push(`<ol start="${numbered[1]}">`);
					openBlock = 'ol';
				}
				html.push(`<li>${formatInline(numbered[2])}</li>`);
			} else if (!line) {
				// A blank line ends a paragraph, but lists may have blank lines between items.
				if (openBlock === 'p') {
					closeBlock();
				}
			} else if (openBlock === 'p') {
				html.push(`<br>${formatInline(line)}`);
			} else {
				closeBlock();
				html.push(`<p>${formatInline(line)}`);
				openBlock = 'p';
			}
		}
		closeBlock();
		return html.join('');
	}

	function formatInline(text) {
		return escapeHtml(text)
			.replace(/`([^`]+)`/g, '$1')
			.replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, '<strong>$1</strong>')
			.replace(/\*(?=\S)([^*]+?)(?<=\S)\*/g, '<em>$1</em>')
			.replace(/(?<!\w)_(?=\S)([^_]+?)(?<=\S)_(?!\w)/g, '<em>$1</em>');
	}

	/* Returns an element's content as plain text, with markers for list items.
	   The element must be visible on the page. */
	function toPlainText(element) {
		const blocks = [];
		for (const node of element.childNodes) {
			const isList = node.nodeName === 'UL' || node.nodeName === 'OL';
			let text;
			if (isList) {
				const firstNumber = node.start ?? 1;
				text = [...node.children].map((item, index) => {
					const marker = node.nodeName === 'OL' ? `${firstNumber + index}.` : '-';
					return `${marker} ${item.innerText.trim()}`;
				}).join('\n');
			} else if (node.querySelector?.(BLOCK_SELECTOR)) {
				text = toPlainText(node);
			} else {
				text = (node.innerText ?? node.textContent).trim();
			}
			if (text) {
				blocks.push(text);
			}
		}
		return blocks.join('\n\n');
	}

	return { clean, fromPlainText, fromMarkdown, toPlainText };
})();
