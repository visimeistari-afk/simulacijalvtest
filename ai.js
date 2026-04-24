const fetch = require('node-fetch');

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

exports.handler = async (event, context) => {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: CORS_HEADERS,
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'Method Not Allowed' }),
    };
  }

  const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
  if (!DEEPSEEK_API_KEY) {
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: 'DEEPSEEK_API_KEY nav konfigurēts.' }),
    };
  }

  try {
    const body = JSON.parse(event.body);

    // 1. Vecais formāts - messages masīvs
    if (body.messages && Array.isArray(body.messages)) {
      const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: body.messages,
          temperature: 0.3,
          max_tokens: 800,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error?.message || 'DeepSeek API failed');

      return {
        statusCode: 200,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        body: JSON.stringify({ result: data.choices[0]?.message?.content || '' }),
      };
    }

    // 2. Jaunais formāts - type + prompt
    const { prompt, currentCode, type } = body;
    if (!prompt) {
      return {
        statusCode: 400,
        headers: CORS_HEADERS,
        body: JSON.stringify({ error: 'Nav norādīts prompt.' }),
      };
    }

    let systemPrompt = '';
    let userPrompt = '';

    if (type === 'code_update') {
      systemPrompt = `Tu esi eksperts Latvijas ekonomiskās simulācijas modeļu uzlabošanā. Tavs uzdevums ir ģenerēt precīzas koda izmaiņas JavaScript funkcijai runForecast. Atbildi TIKAI ar strukturētu JSON objektu šādā formātā: { "explanation": "īss skaidrojums par veiktajām izmaiņām", "changes": [ { "find": "rinda vai koda bloks, ko aizstāt", "replace": "jaunais koda bloks" } ] } Svarīgi: "find" laukam ir precīzi jāsakrīt ar tekstu oriģinālajā kodā.`;
      userPrompt = `Pašreizējais kods:\n\`\`\`javascript\n${currentCode}\n\`\`\`\n\nUzdevums: ${prompt}\n\nAtbildi ar JSON.`;
    } else {
      // Likumprojekta analīze
      systemPrompt = "Tu esi politikas analītiķis. Analizē lietotāja ievadīto likumprojektu un ieteic izmaiņas simulācijas parametriem (morale, ikp, enu, h, edu, def, pvn, iin).";
      userPrompt = `Likumprojekts: ${prompt}\n\nAtbildi īsi, norādot ietekmi uz parametriem.`;
    }

    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 1500,
      }),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error?.message || 'DeepSeek API failed');

    const aiContent = data.choices[0]?.message?.content || '{}';

    return {
      statusCode: 200,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      body: JSON.stringify({ result: aiContent }),
    };
  } catch (error) {
    console.error('AI Function Error:', error);
    return {
      statusCode: 500,
      headers: CORS_HEADERS,
      body: JSON.stringify({ error: error.message }),
    };
  }
};
