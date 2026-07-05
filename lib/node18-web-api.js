/**
 * Minimal Web API compatibility shim for older Node runtimes.
 *
 * Cheerio 1.x pulls in undici, and undici expects a global File constructor.
 * Node 18 does not provide one, so we install a small Blob-backed polyfill
 * before any module imports cheerio.
 */

function ensureFileGlobal() {
    if (typeof globalThis.File !== 'undefined') {
        return globalThis.File;
    }

    class FilePolyfill extends Blob {
        constructor(parts, name, options = {}) {
            super(parts, options);
            this.name = String(name);
            this.lastModified = options.lastModified ?? Date.now();
        }

        get [Symbol.toStringTag]() {
            return 'File';
        }
    }

    Object.defineProperty(globalThis, 'File', {
        value: FilePolyfill,
        writable: true,
        configurable: true,
    });

    return FilePolyfill;
}

ensureFileGlobal();

module.exports = { ensureFileGlobal };
