const dashboard = document.querySelector(".dashboard");
const viewport = document.querySelector(".dashboard-viewport");
const canvas = document.querySelector(".dashboard-canvas");
const results = canvas.querySelector('[data-part="results"]');
const openOverview = results.querySelector('[data-part="overview"]');
const closedOverview = document.querySelector("#layout-closed").content.firstElementChild.cloneNode(true);
const chat = openOverview.querySelector(".assistant-panel");
const composer = chat.querySelector('[data-layer="Action Options"]');
const suggestions = composer.querySelector('[data-layer="Action List"]');
const input = composer.querySelector(".question-input");
const send = composer.querySelector('[data-action="submit"]');
const status = document.querySelector("#prototype-status");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const loadingPanel = document.querySelector("#panel-loading").content;
const answerPanel = document.querySelector("#panel-answer").content;
const typingPanel = document.querySelector("#panel-typing").content;
const queryTemplate = loadingPanel.querySelector('[data-layer="Query Section"]');
const thinkingTemplate = queryTemplate.nextElementSibling;
const answerParts = [...answerPanel.querySelector(".conversation-flow").children].slice(1);
const conversation = answerPanel.querySelector(".conversation").cloneNode(false);
const messages = document.createElement("div");
const sendIcon = send.firstElementChild;
const enabledIcon = typingPanel.querySelector('[data-action="submit"]').firstElementChild.cloneNode(true);
const cancelIcon = loadingPanel.querySelector('[data-action="cancel"]').firstElementChild.cloneNode(true);
const backgroundBadge = openOverview.querySelector('[data-action="open"]');

const questions = {
  threshold: "Соответствует ли документ порогу оригинальности?",
  revision: "Как улучшить текст документа?",
  ai: "Где больше всего ИИ"
};
const additionalAnswers = {
  threshold: [
    "Оригинальность документа — 46.53%. Это ниже стандартного порога 70% на 23.47 процентного пункта.",
    "Начните с раздела 1.2. В описании Drupal одна мысль повторяется сначала разговорным, затем академическим языком."
  ],
  revision: [
    "Начните с раздела 1.2 — описания Drupal. В нём два абзаца передают одну и ту же мысль в разном стиле.",
    "Оставьте один тезис, добавьте своё сравнение и укажите источник."
  ]
};

let replyTimer = 0;
let submitted = "";
let thinking = null;

openOverview.dataset.layout = "open";
closedOverview.dataset.layout = "closed";
closedOverview.inert = true;
results.prepend(closedOverview);
results.append(chat);
chat.style.top = "96px";
canvas.dataset.chat = "open";
chat.dataset.phase = "ready";
suggestions.classList.add("chat-suggestions");
chat.insertBefore(suggestions, composer);
suggestions.style.left = "24px";
suggestions.style.top = "302px";
composer.classList.add("chat-composer");
composer.style.top = "438px";
composer.style.height = "56px";
composer.querySelector('[data-layer="Поле ввода / Вопрос о документе"]').style.top = "0px";
messages.className = "conversation-flow";
conversation.append(messages);
chat.insertBefore(conversation, composer);
conversation.inert = true;
sendIcon.classList.add("send-icon", "send-icon-idle");
enabledIcon.classList.add("send-icon", "send-icon-ready");
cancelIcon.classList.add("send-icon", "send-icon-stop");
send.append(enabledIcon, cancelIcon);

function fitDashboard() {
  const scale = Math.min(1, dashboard.clientWidth / 1920, dashboard.clientHeight / 1080);
  viewport.style.width = (1920 * scale) + "px";
  viewport.style.height = (1080 * scale) + "px";
  canvas.style.setProperty("--dashboard-scale", scale);
}

new ResizeObserver(fitDashboard).observe(dashboard);
fitDashboard();

function syncComposer() {
  const loading = chat.dataset.phase === "loading";
  const hasInput = Boolean(input.value.trim());
  input.readOnly = loading;
  send.disabled = !hasInput && !loading;
  send.dataset.action = loading ? "cancel" : "submit";
  send.dataset.kind = loading ? "stop" : hasInput ? "ready" : "idle";
  send.setAttribute("aria-label", loading ? "Остановить обработку" : "Отправить запрос");
  suggestions.inert = loading || hasInput || messages.childElementCount > 0;
  suggestions.toggleAttribute("data-hidden", suggestions.inert);
  conversation.inert = !messages.childElementCount;
}

syncComposer();

function setChat(open, trigger) {
  if ((canvas.dataset.chat === "open") === open) return;
  const keyboard = trigger?.matches(":focus-visible");
  canvas.dataset.chat = open ? "open" : "closed";
  openOverview.inert = !open;
  closedOverview.inert = open;
  chat.inert = !open;
  backgroundBadge.setAttribute("aria-expanded", String(open));
  const launcher = closedOverview.querySelector('[aria-label="Ассистент"]');
  launcher?.setAttribute("aria-expanded", String(open));

  if (keyboard) {
    const next = open ? input : launcher;
    next?.focus({ preventScroll: true });
  }
  status.textContent = open ? "Ассистент открыт" : "Ассистент закрыт";
}

function showAnswer() {
  replyTimer = 0;
  const type = Object.keys(questions).find(key => questions[key] === submitted);
  const paragraphs = additionalAnswers[type] || (
    /порог|оригиналь/i.test(submitted) ? additionalAnswers.threshold :
    /улучш|правк|исправ/i.test(submitted) ? additionalAnswers.revision : null
  );
  const answer = document.createElement("div");
  answer.className = "chat-reply-content conversation-flow chat-message-in";
  answer.append(...answerParts.map(part => part.cloneNode(true)));
  if (paragraphs) {
    answer.querySelector(".formatted-response").replaceChildren(...paragraphs.map(text => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      return paragraph;
    }));
  }

  // The query stays mounted. The answer appears where the loading indicator was.
  thinking.classList.replace("chat-message-in", "chat-thinking-out");
  thinking.parentElement.append(answer);
  messages.style.paddingBottom = "33px";
  chat.dataset.phase = "answer";
  status.textContent = "Ответ получен";
  syncComposer();
}

function submitQuestion() {
  if (replyTimer || !input.value.trim()) return;
  submitted = input.value.trim();
  const query = queryTemplate.cloneNode(true);
  query.querySelector('[data-layer="Текст запроса"]').textContent = submitted;

  const reply = document.createElement("div");
  reply.className = "chat-reply";
  thinking = thinkingTemplate.cloneNode(true);
  thinking.classList.add("chat-message-in");
  reply.append(thinking);
  query.classList.add("chat-message-in");
  messages.replaceChildren(query, reply);
  messages.style.paddingBottom = "0";
  stopWheel();
  conversation.scrollTop = 0;
  delete results.dataset.answerEnd;

  chat.dataset.phase = "loading";
  input.value = "";
  status.textContent = "Обработка запроса";
  replyTimer = window.setTimeout(showAnswer, 1400);
  syncComposer();
}

function cancelQuestion() {
  if (!replyTimer) return;
  clearTimeout(replyTimer);
  replyTimer = 0;
  thinking.classList.replace("chat-message-in", "chat-thinking-out");
  chat.dataset.phase = "ready";
  input.value = submitted;
  input.focus({ preventScroll: true });
  input.setSelectionRange(input.value.length, input.value.length);
  status.textContent = "Обработка остановлена";
  syncComposer();
}

const actions = {
  open: button => setChat(true, button),
  close: button => setChat(false, button),
  suggestion(button) {
    input.value = questions[button.dataset.question];
    input.focus({ preventScroll: true });
    input.setSelectionRange(input.value.length, input.value.length);
    syncComposer();
  },
  submit: submitQuestion,
  cancel: cancelQuestion,
  fragment: button => setChat(false, button),
  async copy() {
    try {
      await navigator.clipboard.writeText(messages.querySelector(".formatted-response").textContent);
      status.textContent = "Ответ скопирован";
    } catch {
      status.textContent = "Не удалось скопировать ответ";
    }
  },
  check(button) {
    button.setAttribute("aria-checked", String(button.getAttribute("aria-checked") !== "true"));
  },
  "select-all"(button) {
    const boxes = [...results.querySelectorAll('[data-action="check"]')];
    const select = boxes.some(box => box.getAttribute("aria-checked") !== "true");
    boxes.forEach(box => box.setAttribute("aria-checked", String(select)));
    const label = select ? "Снять выбор" : "Выбрать все";
    button.setAttribute("aria-label", label);
    const text = button.querySelector('[data-layer="Text"]');
    if (text) text.textContent = label;
  },
  collapse(button) {
    const body = results.querySelector('[data-part="structure"] [data-layer="Template/Upload Text/Active"]');
    const collapsed = !body.hasAttribute("data-collapsed");
    body.toggleAttribute("data-collapsed", collapsed);
    body.inert = collapsed;
    button.setAttribute("aria-expanded", String(!collapsed));
  },
  document(button) {
    const selected = canvas.querySelector('[data-action="document"][data-selected]');
    if (selected) delete selected.dataset.selected;
    button.dataset.selected = "";
    status.textContent = button.getAttribute("aria-label");
  }
};

for (const vote of ["positive", "negative"]) {
  actions[vote] = button => {
    const selected = button.getAttribute("aria-pressed") !== "true";
    messages.querySelectorAll('[data-action="positive"], [data-action="negative"]').forEach(option => {
      option.setAttribute("aria-pressed", String(option === button && selected));
    });
    status.textContent = selected ? "Оценка ответа сохранена" : "Оценка ответа снята";
  };
}

canvas.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (button && !button.disabled) actions[button.dataset.action]?.(button);
});

input.addEventListener("input", syncComposer);

conversation.addEventListener("scroll", () => {
  const distance = conversation.scrollHeight - conversation.clientHeight - conversation.scrollTop;
  results.toggleAttribute("data-answer-end", chat.dataset.phase === "answer" && conversation.scrollTop > 0 && distance <= 2);
}, { passive: true });

// Keep high-resolution trackpad input native. Animate larger, discrete wheel steps.
let scrollFrame = 0;
let scrollTarget = 0;
let scrollPosition = 0;
let scrollTime = 0;

function smoothWheel(time) {
  const progress = 1 - Math.exp(-(time - scrollTime) / 92);
  scrollTime = time;
  scrollPosition += (scrollTarget - scrollPosition) * progress;
  if (Math.abs(scrollTarget - scrollPosition) < 0.5) {
    conversation.scrollTop = scrollTarget;
    scrollFrame = 0;
    return;
  }
  conversation.scrollTop = scrollPosition;
  scrollFrame = requestAnimationFrame(smoothWheel);
}

function stopWheel() {
  cancelAnimationFrame(scrollFrame);
  scrollFrame = 0;
}

conversation.addEventListener("wheel", event => {
  if (reducedMotion.matches || !event.cancelable || event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
  if (!event.deltaMode && Math.abs(event.deltaY) < 40) {
    stopWheel();
    return;
  }
  const max = conversation.scrollHeight - conversation.clientHeight;
  if (max <= 0) return;
  event.preventDefault();
  const step = event.deltaMode === 1 ? 24 : event.deltaMode === 2 ? conversation.clientHeight : 1;
  const from = scrollFrame ? scrollTarget : conversation.scrollTop;
  scrollTarget = Math.max(0, Math.min(max, from + event.deltaY * step));
  if (!scrollFrame) {
    scrollPosition = conversation.scrollTop;
    scrollTime = performance.now();
    scrollFrame = requestAnimationFrame(smoothWheel);
  }
}, { passive: false });
conversation.addEventListener("pointerdown", stopWheel);
conversation.addEventListener("keydown", stopWheel);

document.addEventListener("keydown", event => {
  if (event.key === "Escape" && canvas.dataset.chat === "open") setChat(false, document.activeElement);
  if (event.key === "Enter" && event.target === input && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    submitQuestion();
  }
});
