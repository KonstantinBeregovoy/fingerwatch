import { createQueue } from '../lib/createQueue';
import { cacheApiId } from './cacheApiId';
import { checkStorages, clearStorages } from './checkStorages';
import { etagId } from './etagId';
import { indexedDbId } from './indexedDbId';
import { localStorageId } from './localStorageId';

const STORAGES = [localStorageId, indexedDbId, cacheApiId, etagId];

const enqueue = createQueue();

/** Finds or saves the ID in all storages of this browser. */
export const checkAllStorages = () => enqueue(() => checkStorages(STORAGES));

/** Deletes the ID and returns the names of the storages that failed. */
export const clearAllStorages = () => enqueue(() => clearStorages(STORAGES));
