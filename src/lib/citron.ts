import { CONFIG } from './config';

export async function assistEngine(prompt: string) {
  try {
    const res = await fetch(CONFIG.citronUrl, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + CONFIG.citronKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: CONFIG.citronModel,
        messages: [
          {
            role: 'system',
            content:
              'You are the NXT CAPTCHA product assistant. Help only with this platform: CAPTCHA, verification, projects, VIP, security, API integration. Professional, clear, no secrets.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.45,
      }),
    });
    if (!res.ok) return 'Assistant is temporarily unavailable. Try again shortly.';
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || data?.content || data?.answer || 'No response.';
  } catch {
    return 'Could not reach the assistant right now.';
  }
}
