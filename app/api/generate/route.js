// app/api/generate/route.js

export async function POST(request) {
  const { word } = await request.json();
  let targetWord = word;

  // 随机词逻辑（不变）
  if (!word || word === '__RANDOM__') {
    try {
      const randomRes = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [{
            role: 'user',
            content: '请提供一个中文词语，要求：1. 有文学美感；2. 仅返回词语，不要任何解释。'
          }],
          temperature: 0.9,
          max_tokens: 10
        })
      });

      if (randomRes.ok) {
        const data = await randomRes.json();
        targetWord = data.choices[0].message.content.trim().replace(/[“”""''\s，。！？]/g, '');
      }
    } catch (e) {
      console.warn('Random word failed:', e);
    }
    if (!targetWord) targetWord = '氤氲';
  }

  if (!targetWord || typeof targetWord !== 'string' || targetWord.length > 20) {
    return Response.json({ error: 'Invalid word' }, { status: 400 });
  }

  try {
    // 👇 更新 Prompt：明确要求“词语解释”
    const prompt = `你是一位中文诗人兼辞书编纂者。请为词语“${targetWord}”完成以下创作：

1. 写一句简洁准确的词语解释（≤20字，如：“形容烟云弥漫的样子”）。
2. 写一句包含“${targetWord}”的主例句（≤20字，有画面感）。
3. 提供4-6个近义词，每个配词语解释（≤20字）。
4. 写一句有趣、有内涵的句子，用来引导下面的近义词（10-20字）。

返回严格 JSON 格式：
{
  "definition": "词语解释",
  "main_example": "主例句",
  "synonyms": [{"word":"词1","example":"解释1"}, ...],
  "transition_sentence": "一句有趣的过渡语"
}`;

    const response = await fetch('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.85,
        max_tokens: 450, // 稍微增加
      }),
    });

    if (!response.ok) {
      throw new Error(`DeepSeek error: ${response.status}`);
    }

    const data = await response.json();
    let content = data.choices[0].message.content;

    try {
      content = content.replace(/```json\s*|\s*```/g, '').trim();
      const result = JSON.parse(content);
      if (
        !result.definition ||
        !result.main_example ||
        !result.transition_sentence ||
        !Array.isArray(result.synonyms)
      ) {
        throw new Error('Invalid structure');
      }
      return Response.json({ ...result, word: targetWord });
    } catch (e) {
      // 👇 回退时也加 definition
      return Response.json({
        definition: `与“${targetWord}”相关的意境`,
        main_example: `他轻轻${targetWord}了门。`,
        synonyms: [
          { word: '推', example: '推窗见月' },
          { word: '敲', example: '敲醒晨光' },
          { word: '掩', example: '掩卷沉思' }
        ],
        transition_sentence: '它有几个安静的同路人：',
        word: targetWord
      });
    }
  } catch (error) {
    console.error('API Error:', error);
    return Response.json({ error: '生成失败，请稍后重试' }, { status: 500 });
  }
}
