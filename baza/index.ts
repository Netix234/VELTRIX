// Edge Function send-push: отправляет уведомление на телефоны менеджера,
// когда в таблицу app_messages добавляется новая строка (Database Webhook, событие INSERT).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

webpush.setVapidDetails(
  Deno.env.get("VAPID_SUBJECT") ?? "mailto:admin@example.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!,
);

const sb = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const rec = payload?.record;
    if (!rec?.uid) return new Response("no record");

    const { data: subs } = await sb
      .from("app_push_subs")
      .select("endpoint,p256dh,auth")
      .eq("uid", rec.uid);

    const body = JSON.stringify({
      title: rec.title || "Сообщение",
      body: rec.body || "",
      tag: `${rec.kind}:${rec.id}`,
      url: "./",
    });

    await Promise.all((subs ?? []).map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          body,
          { TTL: 3600, urgency: "high" },
        );
      } catch (e) {
        // подписка устарела (приложение удалено / запрещены уведомления) — убираем её
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) {
          await sb.from("app_push_subs").delete().eq("endpoint", s.endpoint);
        }
      }
    }));

    return new Response("ok");
  } catch (e) {
    return new Response(String(e), { status: 500 });
  }
});
