export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ reply: 'Метод не поддерживается' });
  }

  const { prompt } = req.body;
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (!apiKey) {
    return res.status(500).json({ reply: 'Не добавлен ключ GEMINI_API_KEY' });
  }

  try {
    const host = ['generativelanguage', 'googleapis', 'com'].join('.');
    const url = `https://${host}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: 'Тебя зовут 12. Ты полезный, дружелюбный и лаконичный ИИ-помощник. Отвечай на языке пользователя.' }]
        },
        contents: [{ parts: [{ text: prompt }] }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(200).json({ reply: 'Ошибка Google API: ' + (data.error?.message || response.status) });
    }

    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || 'Пустой ответ от модели.';
    res.status(200).json({ reply });
  } catch (error) {
    res.status(500).json({ reply: 'Ошибка сервера: ' + error.message });
  }
}

