
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { topic, type, lang, platform } = req.body || {};

    if (!topic) {
      return res.status(400).json({ error: "Topic is required" });
    }

    const prompt = `
You are AA AI YouTube Automation.

Create a complete YouTube video package.

Topic: ${topic}
Video type: ${type || "Short"}
Language: ${lang || "Roman Urdu"}
Platform: ${platform || "Mobile"}

Rules:
1. Make an engaging title and hook.
2. Write a complete voiceover script.
3. Divide the video into scenes.
4. Suggest visuals for every scene.
5. Add captions and sound suggestions.
6. Add relevant hashtags and SEO keywords.
7. Keep platform instructions accurate.
8. If Mobile, do not suggest PC-only controls.
9. Make the content original and suitable for YouTube.

Return everything in clear sections.
`;

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            { role: "user", content: prompt }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "AI request failed"
      });
    }

    return res.status(200).json({
      result: data.choices?.[0]?.message?.content || "No response generated"
    });

  } catch (error) {
    return res.status(500).json({
      error: "Server error. Please try again."
    });
  }
}
