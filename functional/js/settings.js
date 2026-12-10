/* Small settings saved in the browser, such as the Ollama address. */

const Settings = (() => {
	// Other sites can share this site's address on GitHub Pages, so label our data.
	const PREFIX = 'script-workshop.';

	/* Returns a saved setting, or null if there is none. */
	function get(name) {
		try {
			return localStorage.getItem(PREFIX + name);
		} catch {
			return null; // the browser is blocking storage
		}
	}

	function set(name, value) {
		try {
			localStorage.setItem(PREFIX + name, value);
		} catch (error) {
			console.error('Could not save the setting:', error);
		}
	}

	return { get, set };
})();
