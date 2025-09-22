const TELEGRAM_BASE_URL = 'https://api.telegram.org';

export async function sendMessage(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error('TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set.');
  }

  const url = new URL(`/bot${token}/sendMessage`, TELEGRAM_BASE_URL);
  url.searchParams.set('chat_id', chatId);
  url.searchParams.set('text', text);

  const response = await fetch(url);
  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Failed to send message: ${response.status} ${body}`);
  }
}
