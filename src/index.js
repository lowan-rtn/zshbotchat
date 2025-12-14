export default {
  async fetch(request, env) {
    if (request.method !== "POST") {
      return new Response(
        JSON.stringify({ error: "POST only" }),
        {
          status: 405,
          headers: { "Content-Type": "application/json" }
        }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return new Response(
        JSON.stringify({ error: "Invalid JSON body" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const prompt = body.prompt;
    if (!prompt) {
      return new Response(
        JSON.stringify({ error: "Missing prompt" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content:
              "You are a Linux CLI assistant. Reply with the exact command first, then a very short explanation."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      }
    );

    // ⚠️ EXTRACTION CORRECTE DU TEXTE
    const text =
      result?.response?.[0]?.generated_text ??
      result?.response ??
      "No response";

    return new Response(
      JSON.stringify({ answer: text }),
      { headers: { "Content-Type": "application/json" } }
    );
  }
};

