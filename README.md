# 🤖 SmartBot — AI Chat Assistant

A single-page chatbot web app by Ahmad Lashari. SmartBot greets you, answers common questions, tells the time and date, cracks jokes, does safe math, checks **live weather**, and — with a free Gemini key — answers **anything with real AI**. All in the browser, no server or build step needed.

🌐 **Live demo:** https://ahmadlashari55.github.io/chatbot-site/

## ✨ Features

- **Real AI — free, no key needed** — anything the built-in brain can't answer goes to Pollinations free AI (about 100 replies a day per connection, no signup). For better answers and no daily limit, optionally add a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey) via the ⚙️ button (models tried: `gemini-2.5-flash`, then `gemini-2.0-flash`). The key stays in your browser's localStorage only — it is never sent anywhere except Google's API.
- **Live weather** — ask "weather in Lahore" (or any city; defaults to Rahim Yar Khan) and get real current conditions from Open-Meteo. No key needed.
- **Safe math** — `What is 12 + 8?` or `(2+3)*4` is solved by a built-in parser, not `eval()` — no code-injection risk. Supports `+ - * / % ^` and brackets.
- **Smart keyword matching** — greetings match whole words only, so "this" no longer triggers the "hi" reply.
- **Rule-based replies** — greetings and small talk, help and capabilities, time and date, random jokes, thanks and compliments, and friendly fallback replies.
- **Quick replies** — one-tap buttons for Hello, Time, Joke, and Help.
- **Typing indicator** — the bot shows a typing animation before replying.
- **Dark mode** — toggle it from the header, or it follows your system setting automatically.
- **Clear chat** — wipe the conversation and start again.
- **Download chat** — save the conversation as a `chat-history.txt` file.
- **Sound toggle** — a short notification beep when the bot replies (can be muted).
- **Emoji shortcuts** — `:)`, `:D`, `:(`, `<3`, `:o`, and `:p` are converted to emoji.

## 📸 Screenshots

![SmartBot chat interface](screenshots/chat-ui.png)

## 🛠️ Tech Stack

- HTML (`index.html`)
- CSS (`style.css`)
- Vanilla JavaScript (`script.js`) — no frameworks, no dependencies
- Google Fonts: Space Mono and DM Sans
- Optional: Google Gemini API (free tier), Open-Meteo API (free, no key), Pollinations AI (free, no key)

## 📁 Files

| File | What it is |
| --- | --- |
| `index.html` | Page structure: header, AI settings panel, chatbox, quick replies, and input area |
| `style.css` | All styling, including the dark theme, settings panel, and responsive layout |
| `script.js` | Local brain, safe math parser, live weather, Gemini AI, typing indicator, dark mode, sound, clear/download chat |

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

## 🔑 Better AI (optional, free)

AI already works with no key at all (Pollinations, ~100 replies a day). For better answers and no daily limit:

1. Open https://aistudio.google.com/apikey and create a free API key.
2. Open the demo, tap ⚙️, paste the key, tap Save.
3. Ask anything — replies now come from Gemini, with the last few messages kept as context.

Other free options if Gemini asks for billing: a free key from [Groq](https://console.groq.com/keys) or [OpenRouter](https://openrouter.ai/keys) (both free, no card) can be wired in the same way — ask and I'll add it.

## 👨‍💻 Author

Built by **Ahmad Lashari**, a web developer from Pakistan. The bot introduces itself as SmartBot and credits its creator in its replies.
