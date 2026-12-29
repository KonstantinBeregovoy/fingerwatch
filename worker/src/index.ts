import {
  deleteBehavior,
  deleteOldBehavior,
  postBehavior,
} from './behavior/behavior';
import { createRouter } from './createRouter';
import type { Env, Handler } from './createRouter';
import { clearEtag, getEtag } from './etag';
import { getNetwork } from './getNetwork';

const router = createRouter(
  new Map<string, Map<string, Handler>>([
    ['/api/network', new Map([['GET', getNetwork]])],
    [
      '/api/etag',
      new Map([
        ['GET', getEtag],
        ['POST', clearEtag],
      ]),
    ],
    ['/api/behavior', new Map([['POST', postBehavior]])],
    ['/api/behavior/:id', new Map([['DELETE', deleteBehavior]])],
  ]),
);

export default {
  fetch: router,
  scheduled: (_controller, env) => deleteOldBehavior(env),
} satisfies ExportedHandler<Env>;
