export async function POST(request: Request) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return Response.json({ error: '未設定 OPENROUTER_API_KEY' }, { status: 500 });

  const input = await request.json();

  const prompt = `你是一位 Instagram 社交媒體專家，專門為工作坊創作繁體中文內容（香港口語）。

根據以下工作坊資料，生成 Instagram 輪播帖子內容：

工作坊名稱：${input.title}
導師：${input.instructor}
日期：${input.date}
地點：${input.venue}
簡介：${input.description}
重點：${input.highlights}

請以純 JSON 格式回覆（不要加 markdown code blocks 或其他文字）：

{
  "slides": [
    {"heading": "幻燈片二標題（15字以內）", "body": "內文（2-3句，60字以內）"},
    {"heading": "幻燈片三標題（15字以內）", "body": "內文（2-3句，60字以內）"},
    {"heading": "幻燈片四標題（15字以內）", "body": "內文（2-3句，60字以內）"}
  ],
  "caption": "Instagram 說明文字（100-200字，包含工作坊重點及報名號召）",
  "hashtags": ["hashtag1", "hashtag2"]
}

幻燈片依序建議主題：① 今次你會學到... ② 適合你如果... ③ 快啲報名詳情`;

  try {
    const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${key}`,
        'Content-Type': 'application/json',
        'X-Title': 'Silentnight Studios',
      },
      body: JSON.stringify({
        model: 'anthropic/claude-sonnet-4-5',
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      console.error('OpenRouter error:', err);
      return Response.json({ error: '生成失敗，請稍後再試' }, { status: 500 });
    }

    const completion = await res.json();
    const text: string = completion.choices?.[0]?.message?.content ?? '';
    const cleaned = text.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim();
    const data = JSON.parse(cleaned);

    return Response.json(data);
  } catch (err) {
    console.error('Generate error:', err);
    return Response.json({ error: '生成失敗，請稍後再試' }, { status: 500 });
  }
}
