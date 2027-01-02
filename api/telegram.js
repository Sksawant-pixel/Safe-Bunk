export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(200).send('Safe-Bunk Telegram Bot Webhook is Live!');
  }

  const BOT_TOKEN = process.env.BOT_TOKEN;
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_KEY = process.env.SUPABASE_KEY;
  const APP_URL = 'https://' + 'safe-bunk-seven.vercel.app';
  const TG_API = 'https://' + 'api.telegram.org/bot' + BOT_TOKEN;

  const body = req.body || {};

  try {
    if (body.message && body.message.text && body.message.text.startsWith('/start')) {
      const chatId = String(body.message.chat.id);

      await fetch(SUPABASE_URL + '/rest/v1/subscribers?on_conflict=chat_id', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPABASE_KEY,
          'Authorization': 'Bearer ' + SUPABASE_KEY,
          'Prefer': 'resolution=ignore-duplicates'
        },
        body: JSON.stringify({ chat_id: chatId })
      });

      await fetch(TG_API + '/sendMessage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: '🔥 Welcome to *Safe-Bunk: Bunk Like a Pro!*\n\nYou are subscribed! Every evening at *7:30 PM*, I will send you a quick bunk check-in so you never accidentally slip into exam detention.',
          parse_mode: 'Markdown',
          reply_markup: {
            inline_keyboard: [[{ text: '📊 Open Safe-Bunk App', url: APP_URL }]]
          }
        })
      });
    }

    if (body.callback_query) {
      const cb = body.callback_query;
      const chatId = String(cb.message.chat.id);
      const messageId = cb.message.message_id;
      const action = cb.data;

      await fetch(TG_API + '/answerCallbackQuery', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ callback_query_id: cb.id })
      });

      if (action === 'attended_all') {
        await fetch(TG_API + '/editMessageText', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId,
            text: '✅ *Attended All Classes Today!*\n\nDiscipline locked in. Your attendance buffer is safe 🔥',
            parse_mode: 'Markdown'
          })
        });
      } else if (action === 'bunked_today') {
        await fetch(TG_API + '/editMessageText', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: chatId,
            message_id: messageId,
            text: '🚨 *Bunk Detected!*\n\nTap below right now to log your bunk in *Safe-Bunk* before you forget:',
            parse_mode: 'Markdown',
            reply_markup: {
              inline_keyboard: [[{ text: '👉 Log Bunk in Safe-Bunk Now', url: APP_URL }]]
            }
          })
        });
      }
    }
  } catch (err) {
    console.error('Webhook error:', err);
  }

  return res.status(200).json({ ok: true });
}
