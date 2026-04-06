/*
 * TuxChat — Floating chat widget with Tux 🐧
 * Proxied through FastAPI /api/chat endpoint
 * Renders into #chatPanel (chat-messages container in index.html)
 */
const TuxChat = {
  history: [],
  isLoading: false,
  isOpen: false,
  hasUnread: false,

  toggle() {
    if (this.isOpen) this.close(); else this.open();
  },

  open() {
    this.isOpen = true;
    document.getElementById('chatPanel').classList.add('open');
    document.getElementById('chatOverlay').classList.add('open');
    document.getElementById('chatBubbleBtn').classList.add('hidden');
    this.clearUnread();
    // Init lucide icons in the panel
    if (typeof App !== 'undefined' && App.initIcons) App.initIcons();
    const input = document.getElementById('chatInput');
    if (input) setTimeout(() => input.focus(), 350);
    // Scroll to bottom
    const msgs = document.getElementById('chatMessages');
    if (msgs) msgs.scrollTop = msgs.scrollHeight;
  },

  close() {
    this.isOpen = false;
    document.getElementById('chatPanel').classList.remove('open');
    document.getElementById('chatOverlay').classList.remove('open');
    document.getElementById('chatBubbleBtn').classList.remove('hidden');
  },

  setUnread() {
    if (this.isOpen) return;
    this.hasUnread = true;
    document.getElementById('chatFabDot').style.display = '';
  },

  clearUnread() {
    this.hasUnread = false;
    document.getElementById('chatFabDot').style.display = 'none';
  },

  addBubble(role, text) {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${role === 'user' ? 'user' : 'bot'}`;
    if (role === 'user') {
      bubble.innerHTML = `<div class="chat-bubble-content">${this.toPlainText(text)}</div>`;
    } else {
      bubble.innerHTML = `<div class="chat-bubble-avatar">🐧</div><div class="chat-bubble-content">${this.toPlainText(text)}</div>`;
    }
    container.appendChild(bubble);
    container.scrollTop = container.scrollHeight;
  },

  showTyping() {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    const typing = document.createElement('div');
    typing.className = 'chat-bubble bot chat-typing';
    typing.id = 'chatTyping';
    typing.innerHTML = `<div class="chat-bubble-avatar">🐧</div><div class="chat-bubble-content"><span class="typing-dots"><span></span><span></span><span></span></span></div>`;
    container.appendChild(typing);
    container.scrollTop = container.scrollHeight;
  },

  removeTyping() {
    const el = document.getElementById('chatTyping');
    if (el) el.remove();
  },

  async send() {
    if (this.isLoading) return;
    const input = document.getElementById('chatInput');
    if (!input) return;
    const message = input.value.trim();
    if (!message) return;

    input.value = '';
    this.addBubble('user', message);
    this.isLoading = true;
    this.showTyping();

    try {
      const resp = await fetch((App.apiBase || '') + '/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: this.history }),
      });

      this.removeTyping();

      if (!resp.ok) {
        let errText;
        try {
          const errData = await resp.json();
          errText = errData.detail || (resp.status === 429
            ? 'Too many messages! Take a break 😊'
            : 'Oops, Tux is resting. Try again later! 😴');
        } catch {
          errText = resp.status === 429
            ? 'Too many messages! Take a break 😊'
            : 'Oops, Tux is resting. Try again later! 😴';
        }
        this.addBubble('bot', errText);
        this.isLoading = false;
        return;
      }

      const data = await resp.json();
      this.history.push({ role: 'user', content: message });
      this.history.push({ role: 'assistant', content: data.reply });
      if (this.history.length > 20) this.history = this.history.slice(-20);
      this.addBubble('bot', data.reply);
      // Show remaining messages counter
      if (data.remaining >= 0 && data.remaining <= 10) {
        this.addBubble('bot', `📝 ${data.remaining} messages left today`);
      }
      this.setUnread();
    } catch {
      this.removeTyping();
      this.addBubble('bot', 'Oops, can\'t connect to Tux. Try again! 🐧');
    }

    this.isLoading = false;
    const inputEl = document.getElementById('chatInput');
    if (inputEl) inputEl.focus();
  },

  toPlainText(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  },
};
