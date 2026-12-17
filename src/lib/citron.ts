import { CONFIG } from './config';

export async function assistEngine(prompt: string, imageUrl?: string) {
  try {
    const userContent: any = imageUrl
      ? [
          { type: 'text', text: prompt },
          { type: 'image_url', image_url: { url: imageUrl } },
        ]
      : prompt;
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
              'You are the NEXUS CAPTCHA assistant for LORD SATANUS. Only help with this app: CAPTCHA, face/fingerprint gates, projects, VIP, security. Professional. No secrets.',
          },
          { role: 'user', content: userContent },
        ],
        temperature: 0.5,
      }),
    });
    if (!res.ok) return 'Assistant temporarily unavailable.';
    const data = await res.json();
    return data?.choices?.[0]?.message?.content || data?.content || data?.answer || 'No response.';
  } catch {
    return 'Assistant connection failed.';
  }
}
