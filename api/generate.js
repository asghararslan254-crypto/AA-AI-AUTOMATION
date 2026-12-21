export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Only POST requests allowed"
    });
  }

  const { topic, type, lang } = req.body || {};

  if (!topic || topic.length > 300) {
    return res.status(400).json({
      error: "Valid topic required"
    });
  }

  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "API key not configured"
    });
  }

  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content: "You are AA AI, a YouTube content assistant. Create original, useful video content."
            },
            {
              role: "user",
              content: `Create a YouTube video script and ideas.
Topic: ${topic}
Format: ${type || "YouTube Shorts"}
Language: ${lang || "Roman Urdu"}
Include title, hook, script, scene ideas and hashtags.`
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "AI service error. Try again."
      });
    }

    return res.status(200).json({
      result: data.choices?.[0]?.message?.content || "No result generated."
    });

  } catch (error) {
    return res.status(500).json({
      error: "Connection failed. Try again."
    });
  }
}
