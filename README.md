# 🤖 SmartBot — AI Chat Assistant

A single-page chatbot web app by Ahmad Lashari. SmartBot greets you, answers common questions, tells the time and date, cracks jokes, and does simple math — all in the browser, with no server, build step, or API key needed.

## ✨ Features

- **Rule-based replies** — greetings and small talk, help and capabilities, time and date, random jokes, simple math (`What is 12 + 8?`), thanks and compliments, and friendly fallback replies when it doesn't understand a message.
- **Quick replies** — one-tap buttons for Hello, Time, Joke, and Help.
- **Typing indicator** — the bot shows a typing animation before replying.
- **Dark mode** — toggle it from the header, or it follows your system setting automatically.
- **Clear chat** — wipe the conversation and start again.
- **Download chat** — save the conversation as a `chat-history.txt` file.
- **Sound toggle** — a short notification beep when the bot replies (can be muted).
- **Emoji shortcuts** — `:)`, `:D`, `:(`, `<3`, `:o`, and `:p` are converted to emoji.

Note: SmartBot answers with built-in rules in `script.js` — it does not call an AI API. Weather questions get a link to weather.com; it does not fetch live weather data.

## 🛠️ Tech Stack

- HTML (`index.html`)
- CSS (`style.css`)
- Vanilla JavaScript (`script.js`) — no frameworks, no dependencies
- Google Fonts: Space Mono and DM Sans

## 📁 Files

| File | What it is |
| --- | --- |
| `index.html` | Page structure: header, chatbox, quick replies, and input area |
| `style.css` | All styling, including the dark theme and responsive layout |
| `script.js` | Bot replies, typing indicator, dark mode, sound, clear/download chat |

## 🚀 Run It Locally

No installation needed — just open the page in a browser:

```bash
git clone https://github.com/ahmadlashari55/chatbot-site.git
cd chatbot-site
```

Then open `index.html` in your browser, or serve the folder with any static server, for example:

```bash
python3 -m http.server
```

Then open http://localhost:8000 in your browser.

## 👨‍💻 Author

Built by **Ahmad Lashari**, a web developer from Pakistan. The bot introduces itself as SmartBot and credits its creator in its replies.
