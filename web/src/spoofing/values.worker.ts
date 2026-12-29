import { readValues } from './readValues';

// Runs in a background worker, where most scripts that change a page are not.
postMessage(readValues(globalThis));
