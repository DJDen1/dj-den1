
export default {
  async fetch(request, env) {
    const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#171b20">
  <title>DJ_Den1</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: #171b20;
      color: #f1f5f6;
      font-family: Arial, sans-serif;
      display: grid;
      place-items: center;
    }
    main {
      width: min(90%, 440px);
      padding: 32px;
      background: #222930;
      border-radius: 18px;
      text-align: center;
    }
    h1 { color: #39c6bd; }
    p { color: #b8c2c8; line-height: 1.6; }
  </style>
</head>
<body>
  <main>
    <h1>DJ_Den1</h1>
    <p>Система учёта мероприятий</p>
    <p>Приложение успешно запущено.</p>
  </main>
</body>
</html>`;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=UTF-8"
      }
    });
  }
};
