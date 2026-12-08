
export default {
  async fetch(request, env) {
    if (request.method === "POST") {
      const data = await request.json();
      const id = crypto.randomUUID();

      await env.DB.prepare(`
        INSERT INTO events (
          id, event_date, venue, event_type,
          start_time, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id,
        data.date,
        data.venue,
        data.type,
        data.time,
        "pending",
        "pending"
      ).run();

      return Response.json({ success: true, id });
    }

    return new Response(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>DJ_Den1</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#171b20;color:#f1f5f6;font-family:Arial;padding:24px}
main{max-width:440px;margin:35px auto;background:#222930;padding:24px;border-radius:18px}
h1{color:#39c6bd;margin-top:0}
label{display:block;margin:18px 0 7px}
input,select{width:100%;padding:14px;background:#171b20;color:white;border:1px solid #414b54;border-radius:9px;font-size:16px}
button{width:100%;padding:16px;margin-top:24px;background:#39c6bd;border:0;border-radius:9px;font-size:16px;font-weight:bold}
#message{color:#39c6bd;margin-top:16px}
</style>
</head>
<body>
<main>
<h1>DJ_Den1</h1>
<p>Быстрое добавление мероприятия</p>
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
</form>
<div id="message"></div>
</main>
<script>
document.getElementById("eventForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const form=e.target;
 const data=Object.fromEntries(new FormData(form));
 const message=document.getElementById("message");
 message.textContent="Сохраняю...";
 try{
  const response=await fetch("/",{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify(data)
  });
  if(!response.ok) throw new Error();
  message.textContent="Мероприятие добавлено!";
  form.reset();
 }catch{
  message.textContent="Ошибка сохранения";
 }
});
</script>
</body>
</html>`,{headers:{"Content-Type":"text/html; charset=UTF-8"}});
  }
};
