import { RETURNED_HEADER } from '../../../worker/src/etagApi';
import { callApi } from '../api/callApi';
import type { IdStorage } from './idStorage';

const PATH = '/api/etag';

/**
 * The cache of the browser. The server puts an ID into the ETag of an image,
 * and the browser itself sends it back when it asks for the image again.
 */
export const etagId: IdStorage = {
  id: 'etag',
  label: 'Cache (ETag)',
  async read() {
    const response = await callApi(PATH);
    // The browser caches the image only when it is loaded to the end.
    await response.arrayBuffer();
    const value = response.headers.get('ETag')?.match(/"(.+)"/)?.[1];
    if (!value) {
      throw new TypeError('The answer has no ID');
    }
    return { value, isReturned: response.headers.get(RETURNED_HEADER) === '1' };
  },
  async clear() {
    await callApi(PATH, 'POST');
  },
};
