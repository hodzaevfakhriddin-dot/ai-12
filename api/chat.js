export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ reply: 'Метод не поддерживается' });
  }

  const userMessage = (req.body?.message || req.body?.prompt || '').trim();
  if (!userMessage) {
    return res.status(400).json({ reply: 'Пустое сообщение.' });
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({ reply: 'Не добавлен ключ GEMINI_API_KEY' });
  }

  try {
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const url = `https://${host}/v1beta/models/gemini-3.5-flash-lite:generateContent`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{
            text: 'Твое имя — Фахриддин. Если тебя спрашивают, кто ты или как тебя зовут, всегда отвечай, что ты Фахриддин — персональный ИИ-помощник. Никогда не называй себя Gemini или моделью Google. Будь полезным, дружелюбным и лаконичным. Отвечай на языке пользователя.'
          }]
        },
        contents: [{ parts: [{ text: userMessage }] }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        reply: 'Ошибка Google API: ' + (data.error?.message || response.status)
      });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Пустой ответ от модели.';
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ reply: 'Ошибка сервера: ' + error.message });
  }
}
