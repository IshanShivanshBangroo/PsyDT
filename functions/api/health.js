export async function onRequestGet(context) {
  const provider = context.env.AI ? 'workers-ai' : context.env.OPENAI_API_KEY ? 'openai' : 'fallback';
  return Response.json({ ok: true, provider });
}
