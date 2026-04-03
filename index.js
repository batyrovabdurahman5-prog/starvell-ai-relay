const express = require('express');
const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Ключ хранится на сервере — пользователям не нужно его вводить
const GROQ_KEY = process.env.GROQ_API_KEY;

app.post('/ai', async (req, res) => {
  const { messages, systemPrompt } = req.body;
  if (!messages) return res.status(400).json({ error: 'Нет messages' });
  if (!GROQ_KEY) return res.status(500).json({ error: 'API ключ не настроен на сервере' });

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: systemPrompt || 'Ты вежливый помощник продавца.' },
          ...messages
        ],
        max_tokens: 300,
        temperature: 0.7
      })
    });

    const data = await response.json();
    if (!response.ok) return res.status(response.status).json({ error: data.error?.message || 'Groq error' });
    res.json({ reply: data.choices[0].message.content.trim() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/', (req, res) => res.json({ status: 'ok', service: 'Starvell AI Relay' }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Starvell AI relay running on port ${PORT}`));
