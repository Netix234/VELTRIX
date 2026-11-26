// VELTRIX — сервер заявок (Cloudflare Worker).
// Приймає заявки з сайту, зберігає їх (для адмін-панелі) і шле в Telegram-бот.
// Потрібні: секрети BOT_TOKEN, CHAT_ID, ADMIN_TOKEN і KV-сховище з назвою LEADS.
const esc = s => String(s ?? '').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const cut = (s, n) => String(s ?? '').slice(0, n);

export default {
  async fetch(req, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    };
    const out = (body, status = 200) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });

    const url = new URL(req.url);
    const authed = () => (req.headers.get('Authorization') || '') === 'Bearer ' + env.ADMIN_TOKEN;

    // ---- нова заявка з сайту
    if (url.pathname === '/lead' && req.method === 'POST') {
      const raw = await req.text();
      if (raw.length > 10000) return out({ error: 'too large' }, 413);
      let d; try { d = JSON.parse(raw); } catch { return out({ error: 'bad json' }, 400); }
      const lead = {
        name: cut(d.name, 100), phone: cut(d.phone, 20), email: cut(d.email, 120), msg: cut(d.msg, 2000),
        source: cut(d.source, 80), page: cut(d.page, 60), date: cut(d.date, 40), calc: null,
      };
      if (lead.name.length < 2 || !/^\+380\d{9}$/.test(lead.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email) || lead.msg.length < 5)
        return out({ error: 'invalid' }, 400);
      if (d.calc && typeof d.calc === 'object') {
        lead.calc = {
          type: cut(d.calc.type, 80), pages: +d.calc.pages || 0,
          extras: Array.isArray(d.calc.extras) ? d.calc.extras.slice(0, 30).map(x => cut(x, 80)) : [],
          speed: cut(d.calc.speed, 60), total: +d.calc.total || 0, budget: +d.calc.budget || 0,
        };
      }
      const key = 'lead:' + String(Date.now()).padStart(13, '0') + '-' + Math.random().toString(36).slice(2, 7);
      lead.id = key.slice(5);
      await env.LEADS.put(key, JSON.stringify(lead));

      let text = `📩 <b>Нова заявка</b> (${esc(lead.source)})\n\n👤 ${esc(lead.name)}\n📞 ${esc(lead.phone)}\n✉️ ${esc(lead.email)}\n\n📝 ${esc(lead.msg)}`;
      if (lead.calc) {
        const c = lead.calc, f = n => Math.round(n).toLocaleString('uk-UA');
        text += `\n\n🧮 <b>Калькулятор</b>\nТип: ${esc(c.type)}, сторінок: ${c.pages}\nФункції: ${esc(c.extras.join(', ') || 'не обрано')}\nТерміни: ${esc(c.speed)}\nСума: <b>${f(c.total)} грн</b>, бюджет клієнта: ${f(c.budget)} грн`;
      }
      text += `\n\n🕒 ${esc(lead.date)}`;
      try {
        await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ chat_id: env.CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true }),
        });
      } catch (e) { /* заявка вже збережена, Telegram не критичний */ }
      return out({ ok: true });
    }

    // ---- список заявок для адмін-панелі
    if (url.pathname === '/leads' && req.method === 'GET') {
      if (!authed()) return out({ error: 'unauthorized' }, 401);
      const list = await env.LEADS.list({ prefix: 'lead:', limit: 1000 });
      const keys = list.keys.map(k => k.name).sort().reverse().slice(0, 300);
      const items = await Promise.all(keys.map(async k => JSON.parse(await env.LEADS.get(k))));
      return out(items);
    }

    // ---- видалення заявки
    if (url.pathname === '/lead' && req.method === 'DELETE') {
      if (!authed()) return out({ error: 'unauthorized' }, 401);
      const id = url.searchParams.get('id') || '';
      if (!/^[\w-]{5,40}$/.test(id)) return out({ error: 'bad id' }, 400);
      await env.LEADS.delete('lead:' + id);
      return out({ ok: true });
    }
    return out({ error: 'not found' }, 404);
  },
};
