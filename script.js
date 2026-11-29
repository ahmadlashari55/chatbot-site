// ========== SmartBot — rule-based brain + free AI + live weather ==========
// Fast local replies (time, jokes, math...) answer instantly, no key needed.
// Anything else goes to free AI: Pollinations (no key at all) or Gemini
// if a key is saved in settings. No key? The bot still works.
const BOT_NAME = "SmartBot";
const GEMINI_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"]; // tried in order
const GEMINI_KEY_STORAGE = "smartbot_gemini_key";
const DEFAULT_CITY = "Rahim Yar Khan"; // home city fallback for weather

let soundEnabled = true;
let darkMode = false;
let chatHistory = []; // { role: "user" | "bot", text } — last 10 turns, sent to Gemini

// ========== INIT ==========
window.onload = function () {
  detectSystemDarkMode();
  updateAiStatus();
  showWelcomeMessage();
};

function detectSystemDarkMode() {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (prefersDark) {
    document.body.classList.add('dark');
    darkMode = true;
  }
}

function showWelcomeMessage() {
  setTimeout(() => {
    addMessage(`👋 Hello! I'm <strong>${BOT_NAME}</strong>, your smart assistant.<br>` +
      `AI mode is <strong>ON</strong> — free, no key needed. Ask me anything!`, "bot");
  }, 500);
}

// ========== SETTINGS (Gemini API key) ==========
function getGeminiKey() {
  try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim(); } catch (e) { return ""; }
}

function saveGeminiKey() {
  const input = document.getElementById("geminiKeyInput");
  const key = (input.value || "").trim();
  if (!key) { setAiStatus("Please paste a key first.", true); return; }
  try { localStorage.setItem(GEMINI_KEY_STORAGE, key); } catch (e) {}
  input.value = "";
  updateAiStatus();
  setAiStatus("✅ Key saved! AI mode is ON.", false);
  addMessage("🤖 AI mode is now <strong>ON</strong> — I'm connected to Gemini. Ask me anything!", "bot");
}

function clearGeminiKey() {
  try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch (e) {}
  chatHistory = [];
  updateAiStatus();
  setAiStatus("Key removed. Back to built-in replies.", false);
}

function toggleSettings() {
  document.getElementById("settingsPanel").classList.toggle("open");
}

function setAiStatus(text, isError) {
  const el = document.getElementById("aiStatus");
  if (el) { el.textContent = text; el.classList.toggle("error", !!isError); }
}

function updateAiStatus() {
  const on = !!getGeminiKey();
  const status = document.getElementById("botStatus");
  if (status) status.textContent = "Online • AI ready 🤖";
  setAiStatus(on ? "✅ Gemini key saved — using Gemini for best answers." : "✅ Free AI is ON (no key needed). Optional: add a Gemini key for better answers.", false);
}

// ========== HELPERS ==========
// Word-boundary match: "hi" matches "hi!" but NOT "this" or "which".
function hasWord(msg, word) {
  return new RegExp("\\b" + word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i").test(msg);
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Tiny markdown: **bold**, `code`, newlines. Input is escaped first, so no HTML injection.
function renderMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  return out.replace(/\n/g, "<br>");
}

// ========== SAFE MATH (no eval!) ==========
// Tokenises + - * / % ^ ( ) and decimals, then evaluates with shunting-yard.
function safeMath(expr) {
  const clean = expr.replace(/[^0-9+\-*/%^().\s]/g, "").trim();
  if (!clean || !/[0-9]/.test(clean)) return null;
  const tokens = [];
  let i = 0;
  while (i < clean.length) {
    const ch = clean[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      let num = "";
      while (i < clean.length && /[0-9.]/.test(clean[i])) num += clean[i++];
      if ((num.match(/\./g) || []).length > 1) return null;
      tokens.push(parseFloat(num));
    } else if ("+-*/%^()".includes(ch)) {
      // unary minus: "-5" or "(-3" or "2*-3"
      if (ch === "-" && (tokens.length === 0 || tokens[tokens.length - 1] === "(" ||
          (typeof tokens[tokens.length - 1] === "string" && "+-*/%^".includes(tokens[tokens.length - 1])))) {
        tokens.push(0);
      }
      tokens.push(ch);
      i++;
    } else return null;
  }
  const prec = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2, "^": 3 };
  const out = [], ops = [];
  for (const t of tokens) {
    if (typeof t === "number") out.push(t);
    else if (t === "(") ops.push(t);
    else if (t === ")") {
      while (ops.length && ops[ops.length - 1] !== "(") out.push(ops.pop());
      if (!ops.length) return null;
      ops.pop();
    } else {
      while (ops.length && ops[ops.length - 1] !== "(" &&
             (prec[ops[ops.length - 1]] > prec[t] || (prec[ops[ops.length - 1]] === prec[t] && t !== "^")))
        out.push(ops.pop());
      ops.push(t);
    }
  }
  while (ops.length) { const o = ops.pop(); if (o === "(") return null; out.push(o); }
  const stack = [];
  for (const t of out) {
    if (typeof t === "number") stack.push(t);
    else {
      if (stack.length < 2) return null;
      const b = stack.pop(), a = stack.pop();
      let r;
      if (t === "+") r = a + b;
      else if (t === "-") r = a - b;
      else if (t === "*") r = a * b;
      else if (t === "/") { if (b === 0) return null; r = a / b; }
      else if (t === "%") { if (b === 0) return null; r = a % b; }
      else if (t === "^") r = Math.pow(a, b);
      if (!isFinite(r)) return null;
      stack.push(r);
    }
  }
  if (stack.length !== 1) return null;
  const v = stack[0];
  return Math.round(v * 1000000) / 1000000;
}

// ========== RESPOND ==========
async function respond() {
  const input = document.getElementById("userInput");
  const message = input.value.trim();
  if (message === "") return;

  addMessage(message, "user");
  input.value = "";
  chatHistory.push({ role: "user", text: message });
  if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);

  const typingId = "typing-indicator";
  addTypingIndicator(typingId);

  let reply;
  try {
    // 1. Instant local answers — no key, no waiting.
    reply = getLocalReply(message);
    // 2. Live weather (free Open-Meteo API, no key needed).
    if (reply === null && /weather/i.test(message)) reply = await getWeatherReply(message);
    // 3. Real AI: Gemini first when a key is saved (best quality),
    //    otherwise free Pollinations AI — no key needed at all.
    if (reply === null && getGeminiKey()) reply = await askGemini(message);
    if (reply === null) reply = await askPollinations(message);
    // 4. Friendly fallback.
    if (reply === null) {
      reply = getFallbackReply(message);
    }
  } catch (e) {
    reply = "Oops, something went wrong on my side. 😅 Try again in a moment!";
  }

  removeTypingIndicator(typingId);
  addMessage(reply, "bot");
  chatHistory.push({ role: "bot", text: reply.replace(/<[^>]+>/g, "") });
  if (chatHistory.length > 20) chatHistory = chatHistory.slice(-20);
  if (soundEnabled) playSound();
}

function quickReply(text) {
  document.getElementById("userInput").value = text;
  respond();
}

// ========== LOCAL BRAIN (instant, offline) ==========
function getLocalReply(message) {
  const msg = message.toLowerCase();

  // Greetings — word-boundary matching so "this" doesn't trigger "hi"
  if (hasWord(msg, "hello") || hasWord(msg, "hi") || hasWord(msg, "hey") || hasWord(msg, "salam") || hasWord(msg, "aoa"))
    return "Hello there! 👋 How can I assist you today?";
  if (msg.includes("bye") || msg.includes("goodbye") || msg.includes("allah hafiz"))
    return "Goodbye! 👋 Have an amazing day!";
  if (msg.includes("how are you"))
    return "I'm doing great, thanks for asking! 😊 How about you?";
  if (msg.includes("good morning"))
    return "Good morning! ☀️ Hope you have a wonderful day ahead!";
  if (msg.includes("good night"))
    return "Good night! 🌙 Sweet dreams!";

  // Help
  if (msg.includes("help") || msg.includes("what can you do"))
    return `I can help you with:<br>
    ⏰ Current time &amp; date<br>
    😂 Jokes<br>
    🧮 Simple math (safe, no eval)<br>
    🌦️ Live weather — try "weather in Lahore"<br>
    🤖 Anything else — free AI answers it, no key needed<br>
    Just ask me anything!`;

  // Time & Date
  if (hasWord(msg, "time")) {
    const now = new Date();
    return "⏰ Current time: <strong>" + now.toLocaleTimeString() + "</strong>";
  }
  if (hasWord(msg, "date") || msg.includes("today")) {
    const today = new Date();
    return "📅 Today is: <strong>" + today.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) + "</strong>";
  }

  // Jokes
  if (msg.includes("joke") || msg.includes("funny")) {
    const jokes = [
      "Why don't scientists trust atoms? Because they make up everything! 😄",
      "Why did the scarecrow win an award? He was outstanding in his field! 🌾",
      "I told my computer I needed a break... Now it won't stop sending me Kit-Kat ads! 🍫",
      "Why do programmers prefer dark mode? Because light attracts bugs! 🐛",
      "What do you call a fake noodle? An impasta! 🍝",
      "Why did the developer go broke? Because he used up all his cache! 💸"
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  }

  // Math — safe parser, no eval/Function()
  if (msg.includes("calculate") || msg.includes("math") || (/what is/i.test(msg) && /[\d]/.test(msg))) {
    const expression = msg.replace(/what is|calculate|math|please/gi, "").replace(/[?=]/g, "").trim();
    const result = safeMath(expression);
    if (result !== null) return `🧮 Result: <strong>${escapeHtml(expression)} = ${result}</strong>`;
  }

  // Bot identity
  if (msg.includes("who are you") || msg.includes("your name") || msg.includes("what are you"))
    return `🤖 I'm <strong>${BOT_NAME}</strong>, a smart chatbot assistant built with HTML, CSS &amp; JavaScript — now with optional Gemini AI. Created by <strong>Ahmad Lashari</strong>!`;
  if (msg.includes("who made you") || msg.includes("your creator") || msg.includes("who built you"))
    return "👨‍💻 I was built by <strong>Ahmad Lashari</strong>, a web developer from Pakistan! 🇵🇰";

  // Compliments
  if (msg.includes("thank") || msg.includes("thanks") || msg.includes("shukran"))
    return "You're welcome! 😊 Happy to help anytime!";
  if (msg.includes("good bot") || msg.includes("awesome") || hasWord(msg, "smart"))
    return "Aww, thank you! 😊 You're pretty awesome yourself!";

  return null; // not a local topic — try weather / Gemini / fallback
}

function getFallbackReply(message) {
  const defaults = [
    `Hmm, interesting! Tell me more about "${escapeHtml(message)}" 🤔`,
    `I couldn't reach the free AI just now — it allows 100 replies a day per connection. Try again in a bit!`,
    `That's a great question! My AI service is taking a break — try again in a moment. 😊`
  ];
  return defaults[Math.floor(Math.random() * defaults.length)];
}

// ========== LIVE WEATHER (Open-Meteo — free, no key) ==========
async function getWeatherReply(message) {
  const m = message.match(/weather\s+(?:in|for|at|of)?\s*([a-zA-Z][a-zA-Z\s]*)/i);
  let city = (m && m[1] ? m[1].trim() : "") || DEFAULT_CITY;
  city = city.replace(/\?+$/, "").trim() || DEFAULT_CITY;
  try {
    const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
    const geoData = await geo.json();
    if (!geoData.results || !geoData.results.length) return `Sorry, I couldn't find a place called "${escapeHtml(city)}". Try another city name.`;
    const place = geoData.results[0];
    const wx = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`);
    const data = await wx.json();
    const c = data.current;
    const desc = { 0: "Clear sky ☀️", 1: "Mainly clear 🌤️", 2: "Partly cloudy ⛅", 3: "Overcast ☁️", 45: "Foggy 🌫️", 48: "Foggy 🌫️", 51: "Light drizzle 🌦️", 61: "Light rain 🌧️", 63: "Rain 🌧️", 65: "Heavy rain ⛈️", 71: "Light snow 🌨️", 80: "Rain showers 🌧️", 95: "Thunderstorm ⛈️" }[c.weather_code] || "—";
    return `🌦️ <strong>Weather in ${escapeHtml(place.name)}, ${escapeHtml(place.country || "")}</strong><br>` +
      `${desc}<br>🌡️ Temperature: <strong>${c.temperature_2m}°C</strong><br>` +
      `💧 Humidity: ${c.relative_humidity_2m}%<br>💨 Wind: ${c.wind_speed_10m} km/h`;
  } catch (e) {
    return "I couldn't reach the weather service right now. Check your connection and try again.";
  }
}

// ========== FREE AI — Pollinations (no key, no signup) ==========
// Free tier: ~100 replies a day per IP. Returns null on limit/error so the
// bot falls back gracefully instead of showing an error page.
async function askPollinations(message) {
  try {
    const context = chatHistory.slice(-6).map(t => `${t.role === "user" ? "User" : "SmartBot"}: ${t.text}`).join("\n");
    const prompt = `You are SmartBot, a friendly AI chat assistant created by Ahmad Lashari, a web developer from Pakistan. Answer briefly and helpfully, in the same language as the user.\n\n${context}\nUser: ${message}\nSmartBot:`;
    const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}?model=openai`);
    if (!res.ok) return null;
    const text = (await res.text()).trim();
    if (!text || /free limit reached/i.test(text)) return null;
    return renderMarkdown(text);
  } catch (e) {
    return null;
  }
}

// ========== GEMINI AI (free tier, key saved in your browser only) ==========
async function askGemini(message) {
  const key = getGeminiKey();
  const contents = chatHistory.slice(-10).map(t => ({
    role: t.role === "user" ? "user" : "model",
    parts: [{ text: t.text }]
  }));
  const body = JSON.stringify({
    system_instruction: { parts: [{ text: `You are ${BOT_NAME}, a friendly AI chat assistant created by Ahmad Lashari, a web developer from Pakistan. Answer briefly and helpfully. If asked who made you, say Ahmad Lashari.` }] },
    contents
  });
  let lastError = "";
  for (const model of GEMINI_MODELS) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
      });
      const data = await res.json();
      if (!res.ok) { lastError = (data.error && data.error.message) || ("HTTP " + res.status); continue; }
      const text = data.candidates && data.candidates[0] && data.candidates[0].content &&
        data.candidates[0].content.parts.map(p => p.text || "").join("");
      if (text) return renderMarkdown(text);
      lastError = "Empty reply from Gemini.";
    } catch (e) { lastError = "Network error reaching Gemini."; }
  }
  return `Gemini didn't answer (${escapeHtml(lastError)}). Check your key (⚙️) — it may be wrong or the free quota may be used up for today.`;
}

// ========== UI FUNCTIONS ==========
function addTypingIndicator(id) {
  const chatbox = document.getElementById("chatbox");
  const typingDiv = document.createElement("div");
  typingDiv.className = "message bot typing";
  typingDiv.id = id;
  typingDiv.innerHTML = `<span></span><span></span><span></span>`;
  chatbox.appendChild(typingDiv);
  chatbox.scrollTop = chatbox.scrollHeight;
}

function removeTypingIndicator(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function addMessage(text, sender) {
  const chatbox = document.getElementById("chatbox");
  const msgDiv = document.createElement("div");
  msgDiv.className = "message " + sender;
  msgDiv.innerHTML = convertEmojis(text);
  chatbox.appendChild(msgDiv);
  chatbox.scrollTop = chatbox.scrollHeight;
}

function convertEmojis(text) {
  return text
    .replace(/:\)/g, "🙂")
    .replace(/:D/g, "😄")
    .replace(/:\(/g, "😢")
    .replace(/<3/g, "❤️")
    .replace(/:o/gi, "😮")
    .replace(/:p/gi, "😛");
}

function handleKey(event) {
  if (event.key === "Enter") respond();
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
  darkMode = !darkMode;
}

function clearChat() {
  const chatbox = document.getElementById("chatbox");
  chatbox.innerHTML = "";
  chatHistory = [];
  showWelcomeMessage();
}

function downloadChat() {
  const messages = document.querySelectorAll('.message');
  let chatText = `Chat History — ${BOT_NAME}\n`;
  chatText += `Date: ${new Date().toLocaleString()}\n`;
  chatText += "=".repeat(40) + "\n\n";
  messages.forEach(msg => {
    const sender = msg.classList.contains('user') ? 'You' : BOT_NAME;
    chatText += `${sender}: ${msg.innerText}\n\n`;
  });
  const blob = new Blob([chatText], { type: 'text/plain' });
  const link = document.createElement('a');
  link.download = 'chat-history.txt';
  link.href = URL.createObjectURL(blob);
  link.click();
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  document.getElementById("soundBtn").textContent = soundEnabled ? "🔔" : "🔕";
}

function playSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    oscillator.frequency.value = 520;
    oscillator.type = "sine";
    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.3);
  } catch(e) {}
}
