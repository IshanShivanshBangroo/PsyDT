import { generateModuleResponse } from '../../lib/coach.js';

export async function onRequestPost(context) {
  try {
    const payload = await context.request.json();
    const response = await generateModuleResponse({
      moduleId: payload?.moduleId,
      payload,
      apiKey: context.env.OPENAI_API_KEY,
      ai: context.env.AI
    });
    return Response.json(response);
  } catch (error) {
    return Response.json({ ok: false, error: String(error?.message || error) }, { status: 500 });
  }
}

export async function onRequestOptions() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: 'POST, OPTIONS'
    }
  });
}
