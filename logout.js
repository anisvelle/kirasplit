import { json, route } from '../../_lib/http.js';
import { endSession } from '../../_lib/session.js';
export const onRequest = route(['POST'], async ({ request, env }) => json({ ok: true }, 200, [await endSession(request, env)]));
