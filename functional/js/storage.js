/* Saves scripts in the browser using IndexedDB. */

const ScriptStorage = (() => {
	const DATABASE_NAME = 'script-workshop';
	const DATABASE_VERSION = 1;
	const STORE_NAME = 'documents';

	let databasePromise = null;

	function openDatabase() {
		databasePromise ??= new Promise((resolve, reject) => {
			const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
			request.onupgradeneeded = () => {
				request.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
			};
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
		return databasePromise;
	}

	/* Returns the saved document, or undefined if there is none. */
	async function load(id) {
		const database = await openDatabase();
		return new Promise((resolve, reject) => {
			const request = database.transaction(STORE_NAME).objectStore(STORE_NAME).get(id);
			request.onsuccess = () => resolve(request.result);
			request.onerror = () => reject(request.error);
		});
	}

	/* Saves a document object. It must have an "id" property. */
	async function save(scriptDocument) {
		const database = await openDatabase();
		return new Promise((resolve, reject) => {
			const transaction = database.transaction(STORE_NAME, 'readwrite');
			transaction.objectStore(STORE_NAME).put(scriptDocument);
			transaction.oncomplete = () => resolve();
			transaction.onerror = () => reject(transaction.error);
			transaction.onabort = () => reject(transaction.error);
		});
	}

	return { load, save };
})();
