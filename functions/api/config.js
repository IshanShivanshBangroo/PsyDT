import { buildClientConfig } from '../../lib/coach.js';

export async function onRequestGet() {
  return Response.json(buildClientConfig());
}
