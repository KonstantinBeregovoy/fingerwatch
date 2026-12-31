/** Settings from Wrangler. */
export interface Env {
  /** Address of the site in local development. Never set in production. */
  DEV_ORIGIN?: string;
  DB: D1Database;
  BEHAVIOR_LIMIT: RateLimit;
}

export type Handler = (
  request: Request,
  env: Env,
) => Response | Promise<Response>;

/** Path → method → handler. The path may end with ":id". */
export type Routes = ReadonlyMap<string, ReadonlyMap<string, Handler>>;

/** Makes the function that answers every request to the API. */
export function createRouter(routes: Routes) {
  return async (request: Request, env: Env): Promise<Response> => {
    const response =
      env.DEV_ORIGIN && request.method === 'OPTIONS'
        ? allowDevMethods()
        : await route(routes, request, env);
    allowDevOrigin(response, env);
    return response;
  };
}

function route(routes: Routes, request: Request, env: Env) {
  const { pathname } = new URL(request.url);
  const methods =
    routes.get(pathname) ?? routes.get(pathname.replace(/[^/]+$/, ':id'));
  if (!methods) {
    return Response.json({ error: 'Not found' }, { status: 404 });
  }
  const handler = methods.get(request.method);
  if (!handler) {
    return Response.json(
      { error: 'Method not allowed' },
      { status: 405, headers: { Allow: [...methods.keys()].join(', ') } },
    );
  }
  return handler(request, env);
}

/** The browser asks this before it sends JSON or DELETE to another port. */
function allowDevMethods(): Response {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Methods': 'GET, POST, DELETE',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

/**
 * Locally the site and the API run on different ports, so the browser needs
 * CORS. In production they share one origin and no other site may read answers.
 */
function allowDevOrigin(response: Response, { DEV_ORIGIN }: Env) {
  if (DEV_ORIGIN) {
    response.headers.set('Access-Control-Allow-Origin', DEV_ORIGIN);
    // Without this the page cannot read headers such as ETag.
    response.headers.set(
      'Access-Control-Expose-Headers',
      [...response.headers.keys()].join(', '),
    );
  }
}
