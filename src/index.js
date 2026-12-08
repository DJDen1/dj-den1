
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "POST" && url.pathname === "/api/events") {
      try {
        const data = await request.json();

        if (!data.date || !data.venue || !data.type || !data.time) {
          return Response.json({ error: "Заполните все поля" }, { status: 400 });
        }

        const id = crypto.randomUUID();

        await env.DB.prepare(`
          INSERT INTO events (id, event_date, venue, event_type, start_time)
          VALUES (?, ?, ?, ?, ?)
        `).bind(id, data.date, data.venue, data.type, data.time).run();

        return Response.json({ success: true, id });
      } catch {
        return Response.json({ error: "Не удалось сохранить мероприятие" }, { status: 500 });
      }
    }

    if (request.method === "GET" && url.pathname === "/api/events") {
      const result = await env.DB.prepare(`
        SELECT id, event_date, venue, event_type, start_time
        FROM events
        WHERE deleted_at IS NULL
        ORDER BY event_date, start_time
      `).all();

      return Response.json(result.results);
    }

    return new Response(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DJ_Den1</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:20px;background:#171b20;color:#f1f5f6;font-family:Arial,sans-serif}
main{max-width:650px;margin:25px auto}
h1{color:#39c6bd}
.panel{background:#222930;padding:22px;border-radius:16px;margin-bottom:20px}
label{display:block;margin:15px 0 7px}
input,select{width:100%;padding:13px;background:#171b20;color:white;border:1px solid #414b54;border-radius:8px;font-size:16px}
button{width:100%;padding:15px;margin-top:20px;background:#39c6bd;border:0;border-radius:8px;font-size:16px;font-weight:bold;cursor:pointer}
.event{padding:14px 0;border-bottom:1px solid #414b54}
.event:last-child{border:0}
.muted{color:#aeb8bf;font-size:14px}
#message{margin-top:14px;color:#39c6bd}
</style>
</head>
<body>
<main>
<h1>DJ_Den1</h1>
<section class="panel">
<h2>Быстрое добавление</h2>
<form id="eventForm">
<label>Дата</label>
<input name="date" type="date" required>
<label>Площадка</label>
<input name="venue" placeholder="Название ресторана или зала" required>
<label>Тип мероприятия</label>
<select name="type" required>
<option value="">Выбрать тип</option>
<option>Свадьба</option>
<option>Юбилей</option>
<option>Корпоратив</option>
<option>Другое</option>
</select>
<label>Время начала</label>
<input name="time" type="time" required>
<button type="submit">Добавить мероприятие</button>
<div id="message"></div>
</form>
</section>
<section class="panel">
<h2>Мероприятия</h2>
<div id="events" class="muted">Загрузка...</div>
</section>
</main>
<script>
const form = document.getElementById("eventForm");
const message = document.getElementById("message");
const list = document.getElementById("events");

function safe(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[c]);
}

async function loadEvents() {
  try {
    const response = await fetch("/api/events");
    if (!response.ok) throw new Error();
    const events = await response.json();

    list.innerHTML = events.length
      ? events.map(e => \`
        <div class="event">
          <strong>\${safe(e.event_date)} · \${safe(e.start_time)}</strong>
          <div>\${safe(e.venue)}</div>
          <div class="muted">\${safe(e.event_type)}</div>
        </div>
      \`).join("")
      : "Мероприятий пока нет";
  } catch {
    list.textContent = "Не удалось загрузить мероприятия";
  }
}

form.addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "Сохраняю...";

  try {
    const data = Object.fromEntries(new FormData(form));
    const response = await fetch("/api/events", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify(data)
    });

    if (!response.ok) throw new Error();

    message.textContent = "Мероприятие сохранено";
    form.reset();
    await loadEvents();
  } catch {
    message.textContent = "Ошибка сохранения. Попробуйте ещё раз.";
  }
});

loadEvents();
</script>
</body>
</html>`, {
      headers: { "Content-Type": "text/html; charset=UTF-8" }
    });
  }
};
