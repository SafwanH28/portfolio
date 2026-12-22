import { reply, followUps, STEPS, WAKE, MODELS, BOBATHON_PHOTO } from "./brain.js";

const $ = (s) => document.querySelector(s);
const app = $(".app");
const log = $("#log");
const form = $("#ask");
const box = form.elements.q;
const send = $("#send");
const bill = $("#bill");
const model = $("#model");
const side = $("#side");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = matchMedia("(max-width: 800px)");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const BACKUP_NOTE = `<p class="note">Answered by the backup model (regular expressions). The real one is offline or over budget.</p>`;

// One entry per sidebar button, kept until the page reloads, so switching chats loses nothing.
// history is what the API gets as context; seen counts the scripted replies.
const chats = new Map();
const blank = () => ({ history: [], seen: {}, nodes: [], button: null });
let here = blank(); // the chat on screen
let run = 0; // bumped when a chat is stopped or left, so replies still arriving for it give up
let request = null; // aborts the API call in flight
let asked = 0;

// Follow the answer down as it grows, unless the visitor has scrolled up to read. Checked here
// as well as on scroll: words land faster than the browser reports scrolling.
let follow = true;
let lastTop = 0;
function noticeScroll() {
  if (log.scrollHeight - log.scrollTop - log.clientHeight < 8) follow = true;
  else if (log.scrollTop < lastTop) follow = false;
  lastTop = log.scrollTop;
}
function bottom() {
  noticeScroll();
  if (follow) log.scrollTop = log.scrollHeight;
  lastTop = log.scrollTop; // the browser caps it at the real bottom
}
log.addEventListener("scroll", noticeScroll);

function bubble(who) {
  const el = document.createElement("div");
  el.className = `msg ${who}`;
  log.append(el);
  return el;
}

// Model output is untrusted, so it goes in as text. Only URLs and emails become links.
const LINKABLE = /(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;
function linked(tag, text) {
  const el = document.createElement(tag);
  el.append(
    ...text.split(LINKABLE).map((part, i) => {
      if (i % 2 === 0) return part;
      const link = document.createElement("a");
      link.href = part.includes("://") ? part : `mailto:${part}`;
      link.textContent = part;
      link.target = "_blank";
      link.rel = "noopener";
      return link;
    }),
  );
  return el;
}

// Plain text to paragraphs, with "- " lines as a list, so real answers look like scripted ones.
function render(el, text) {
  const blocks = [];
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const item = line.match(/^\s*[-•](?:\s+(.*)|$)/);
    if (!item) blocks.push(linked("p", line));
    else {
      if (blocks.at(-1)?.tagName !== "UL") blocks.push(document.createElement("ul"));
      blocks.at(-1).append(linked("li", item[1] ?? ""));
    }
  }
  el.replaceChildren(...blocks);
}

// Asks the API. Resolves to null when it is down, over its limit, or stopped.
function callApi(context) {
  request = new AbortController();
  return fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: context }),
    signal: AbortSignal.any([request.signal, AbortSignal.timeout(25_000)]), // a hung request falls back instead of thinking forever
  }).then(
    (res) => (res.ok ? res.body : null),
    () => null,
  );
}

// The real answer, streamed into el as it arrives. Returns null if the API gave us nothing.
async function live(el, body, id) {
  let text = "";
  try {
    const reader = body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done || id !== run) break;
      text += value;
      el.className = "msg bot";
      render(el, text);
      bottom();
    }
  } catch {
    // stopped, or the network dropped: keep whatever arrived, otherwise the backup answers
  }
  return text.trim() || null;
}

// the pieces of a scripted reply that appear one at a time, photos included
const BLOCKS = "p, li, blockquote, figure";
// questions about the Bob-a-thon win get the photo under a real answer, once per chat
const ASKS_ABOUT_THE_WIN = /bob-?a-?thon|hackathon|quantum ?cat|\baward|prize|\b(win|won|winner)\b/i;

// Reveals a scripted reply word by word so it looks like it is being generated.
async function stream(el, html, id) {
  el.innerHTML = html; // trusted: static strings from brain.js, never visitor or model text
  if (calm) return bottom();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const words = nodes.map((n) => n.data.match(/\s*\S+\s*|\s+/g) ?? []);
  nodes.forEach((n) => (n.data = ""));
  el.querySelectorAll(BLOCKS).forEach((b) => (b.hidden = true));
  for (const [i, node] of nodes.entries()) {
    for (const word of words[i]) {
      if (id !== run) return;
      node.parentElement.closest(BLOCKS)?.removeAttribute("hidden");
      node.data += word;
      bottom();
      await sleep(22);
    }
  }
}

// The row under a finished answer. Copy works. The thumbs report to Safwan, who is asleep.
const ACTIONS = `<div class="acts">
  <button class="icon-btn" type="button" data-act="copy" aria-label="Copy answer"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M5.5 15A1.5 1.5 0 0 1 4 13.5V6a2 2 0 0 1 2-2h7.5A1.5 1.5 0 0 1 15 5.5" /></svg></button>
  <button class="icon-btn" type="button" data-act="up" aria-pressed="false" aria-label="Good answer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11v9H4v-9zM7 11l4-7a2.2 2.2 0 0 1 2.2 2.6L12.7 10H18a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 16.8 20H7" /></svg></button>
  <button class="icon-btn" type="button" data-act="down" aria-pressed="false" aria-label="Bad answer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17 13V4h3v9zM17 13l-4 7a2.2 2.2 0 0 1-2.2-2.6L11.3 14H6a2 2 0 0 1-2-2.4l1.2-6A2 2 0 0 1 7.2 4H17" /></svg></button>
  <span role="status"></span>
</div>`;
const VERDICTS = {
  up: "Thanks. Safwan will hear about this. Eventually.",
  down: "Noted. Forwarded to Safwan, who is asleep.",
};

// Closes off an answer: the action row under it, and questions the visitor has not asked yet.
function finish(el) {
  el.insertAdjacentHTML("beforeend", ACTIONS);
  log.querySelector(".follow")?.remove();
  const questions = followUps(here.history.filter((m) => m.role === "user").map((m) => m.content));
  if (!questions.length) return bottom();
  const row = document.createElement("div");
  row.className = "chips follow";
  row.setAttribute("aria-label", "Suggested follow-up questions");
  for (const question of questions) {
    row.append(Object.assign(document.createElement("button"), { type: "button", textContent: question }));
  }
  log.append(row);
  bottom();
}

log.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-act]");
  if (!button) return;
  const row = button.parentElement;
  const status = row.querySelector("[role=status]");
  const { act } = button.dataset;
  if (act === "copy") {
    const parts = [...row.parentElement.children].filter((c) => c !== row).map((c) => c.innerText);
    status.textContent = await navigator.clipboard.writeText(parts.join("\n\n")).then(
      () => "Copied. Cite your sources.",
      () => "Your browser blocked the copy.",
    );
    return;
  }
  for (const b of row.querySelectorAll("[aria-pressed]")) b.setAttribute("aria-pressed", b === button);
  status.textContent = VERDICTS[act];
});

// While an answer is being written, the send button stops it. Typing turns it back into send,
// and that question waits its turn.
let busy = false;
function syncSend() {
  const stop = busy && !box.value.trim();
  send.classList.toggle("stop", stop);
  send.setAttribute("aria-label", stop ? "Stop answering" : "Send message");
}
function setBusy(on) {
  busy = on;
  log.setAttribute("aria-busy", on);
  syncSend();
}

// One reply at a time. A job is dropped if it was stopped, or its chat was left, before its turn.
let queue = Promise.resolve();
function enqueue(job) {
  const id = run;
  setBusy(true);
  const mine = queue
    .then(() => id === run && job(id))
    .catch(console.error) // one failed reply must never block every reply after it
    .then(() => queue === mine && setBusy(false));
  queue = mine;
}

// Stops the answer being written and drops any still waiting.
function halt() {
  if (!busy) return;
  run++;
  request?.abort();
  queue = Promise.resolve();
  setBusy(false);
  const el = log.querySelector(".thinking");
  if (!el) return;
  el.className = "msg bot";
  el.innerHTML = `<p class="note">Stopped. OpenAI probably charged for it anyway.</p>`;
}

function ask(question) {
  question = question.trim().slice(0, 500);
  if (!question) return;
  app.classList.remove("empty");
  log.querySelector(".follow")?.remove();
  bubble("user").textContent = question;
  follow = true;
  lastTop = 0; // a new question always scrolls into view
  bottom();
  const { history, seen } = here;
  history.push({ role: "user", content: question });
  if (!here.button) list(question);
  const context = history.slice(-8);
  // the first question of a visit tries to wake Safwan; after that, one line per question
  const steps = asked === 0 ? WAKE : [STEPS[asked % STEPS.length]];
  bill.textContent = `$${(++asked * 0.02).toFixed(2)}`;

  enqueue(async (id) => {
    const el = bubble("bot thinking");
    const body = callApi(context); // starts now; the lines below play while the model thinks
    for (const [i, step] of steps.entries()) {
      if (i) await sleep(1300); // hold the previous line long enough to read
      if (id !== run) return;
      el.textContent = step;
      bottom();
    }
    let answer = null;
    try {
      // the pause keeps the "thinking" line readable when the answer comes back instantly
      const [ready] = await Promise.all([body, sleep(calm ? 0 : 700)]);
      if (id !== run) return;
      if (ready) answer = await live(el, ready, id);
      if (answer) {
        history.push({ role: "assistant", content: answer }); // kept even when stopped halfway
        if (id !== run) return;
        if (ASKS_ABOUT_THE_WIN.test(question) && !log.querySelector("figure")) {
          el.insertAdjacentHTML("beforeend", BOBATHON_PHOTO); // trusted: static string from brain.js
        }
        return finish(el);
      }
      if (id !== run) return;
      el.className = "msg bot";
      await stream(el, reply(question, seen) + BACKUP_NOTE, id);
    } catch (err) {
      // whatever went wrong, the visitor still gets an answer instead of a stuck "thinking" line
      console.error(err);
      if (id !== run) return;
      el.className = "msg bot";
      el.innerHTML = reply(question, seen) + BACKUP_NOTE; // trusted: static strings from brain.js
    }
    if (id !== run) return;
    history.push({ role: "assistant", content: el.textContent });
    finish(el);
  });
}

// Puts the visitor's own chat at the top of the sidebar, named after its first question.
function list(question) {
  const button = Object.assign(document.createElement("button"), { type: "button", textContent: question });
  $(".recents h2").after(button);
  mark(button);
  here.button = button;
  chats.set(button, here);
}

function mark(button) {
  $(".recents [aria-current]")?.removeAttribute("aria-current");
  button?.setAttribute("aria-current", "true");
}

// Opens a chat from the sidebar, or an empty one when no button is given.
function open(button) {
  halt();
  here.nodes = [...log.childNodes];
  here = chats.get(button) ?? blank();
  mark(button);
  log.replaceChildren(...here.nodes);
  if (button && !here.button) {
    // a pre-made chat, opened for the first time
    here.button = button;
    chats.set(button, here);
    let el;
    for (const question of button.dataset.chat.split("|")) {
      bubble("user").textContent = question;
      el?.insertAdjacentHTML("beforeend", ACTIONS);
      el = bubble("bot");
      el.innerHTML = reply(question, here.seen); // trusted: static strings from brain.js
      here.history.push({ role: "user", content: question }, { role: "assistant", content: el.textContent });
    }
    follow = false; // start reading from the top
    finish(el);
  }
  app.classList.toggle("empty", !button);
  log.scrollTop = 0;
  if (narrow.matches) document.body.dataset.side = "closed";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!box.value.trim()) return halt();
  ask(box.value);
  form.reset();
  syncSend();
});
box.addEventListener("input", syncSend);
// Enter sends, Shift+Enter adds a line. isComposing: Enter is also how some keyboards accept a word.
box.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" || e.shiftKey || e.isComposing) return;
  e.preventDefault();
  if (box.value.trim()) form.requestSubmit();
});

// suggestion chips, both under the text box and in the résumé viewer
document.addEventListener("click", (e) => {
  const chip = e.target.closest(".chips button");
  if (!chip) return;
  ask(chip.textContent);
  if (viewerCoversChat.matches) showResume(false); // on small screens, get out of the way of the answer
});

$(".recents").addEventListener("click", (e) => {
  if (e.target.matches("button")) open(e.target);
});

$("#new-chat").addEventListener("click", () => {
  open();
  if (!narrow.matches) box.focus();
});

for (const button of document.querySelectorAll(".side-toggle")) {
  button.addEventListener("click", () => {
    document.body.dataset.side = side.offsetWidth ? "closed" : "open";
  });
}

// Browser storage that shrugs when it is blocked (private window, strict settings).
const store = (area) => ({
  get(key) {
    try {
      return window[area].getItem(key);
    } catch {
      return null; // behave as if nothing was saved
    }
  },
  set(key, value) {
    try {
      value === null ? window[area].removeItem(key) : window[area].setItem(key, value);
    } catch {
      // nothing to do: the choice simply will not be remembered
    }
  },
});
const pref = store("localStorage");
const session = store("sessionStorage");

// Opening title card: the words come into focus letter by letter on a black screen, then
// it hands over to the site. Any click or key skips it. Visitors who ask for reduced
// motion never see it.
async function playIntro(el) {
  const headline = el.querySelector(".headline");
  const aside = el.querySelector(".aside");
  let skipped = false;
  const skip = () => (skipped = true);
  addEventListener("keydown", skip, { once: true });
  el.addEventListener("pointerdown", skip, { once: true });
  const pause = (ms) => (skipped ? null : sleep(ms));

  const span = (className, text = "") => Object.assign(document.createElement("span"), { className, textContent: text });
  const letters = (text) => [...text].map((c) => span("ch", c));
  // every letter is its own span so it can appear alone; words are wrapped so they never split
  function lay(parent, text) {
    const all = [];
    for (const part of text.split(/(\s+)/)) {
      if (!part.trim()) {
        if (part) parent.append(" ");
        continue;
      }
      const word = span("word");
      const chars = letters(part);
      word.append(...chars);
      parent.append(word);
      all.push(...chars);
    }
    return all;
  }
  // brings letters in left to right, or takes them back right to left
  async function show(list, ms, on = true) {
    for (const ch of on ? list : [...list].reverse()) {
      if (skipped) return;
      ch.classList.toggle("on", on);
      await sleep(on && ch.textContent === "." ? 210 : ms); // dots land slowly, like stalling
    }
  }

  // lay everything out up front, invisible, so nothing shifts as it appears
  const line1 = lay(headline, "Welcome to SafwanGPT,");
  headline.append(document.createElement("br"));
  const line2 = lay(headline, "one of the world's ");
  const swap = span("swap");
  let last = letters("smartest");
  swap.append(...last);
  headline.append(swap);
  const sleeping = lay(aside, "uhh, looks like Safwan is sleeping...");
  aside.append(document.createElement("br"));
  const waking = lay(aside, "waking Safwan up now...");

  await pause(700);
  await show([...line1, ...line2, ...last], 26);
  await pause(800);

  // take "smartest" back and settle for "AIs..."
  swap.style.width = `${swap.offsetWidth}px`;
  await show(last, 34, false);
  await pause(350);
  last = letters("AIs...");
  swap.replaceChildren(...last);
  swap.style.width = `${last.at(-1).getBoundingClientRect().right - last[0].getBoundingClientRect().left}px`;
  await pause(300);
  await show(last, 60);
  await pause(750);

  await show(sleeping, 24);
  await pause(550);
  await show(waking, 24);
  await pause(1300);
}

async function intro() {
  const el = $("#intro");
  if (calm || document.documentElement.dataset.intro === "off") return el.remove();
  el.style.animation = "none"; // the script is alive, so the CSS failsafe timer is not needed
  // opened in a background tab: wait until someone is actually looking
  if (document.hidden) await new Promise((r) => document.addEventListener("visibilitychange", r, { once: true }));
  try {
    await playIntro(el);
  } catch (err) {
    console.error(err); // a broken intro must never stand between a visitor and the site
  }
  el.classList.add("done");
  await sleep(700);
  el.remove();
  session.set("intro", "seen"); // once per visit: reloading goes straight to the site
  if (!narrow.matches) box.focus();
}
intro();

// phone: the open drawer closes when you tap outside it or press Escape
const closeDrawer = () => narrow.matches && side.offsetWidth && (document.body.dataset.side = "closed");
app.addEventListener(
  "click",
  (e) => {
    if (!closeDrawer()) return;
    e.preventDefault(); // the tap only closes the drawer; it does not also press what was under it
    e.stopPropagation();
  },
  true,
);
addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || settings.open) return; // the settings dialog handles its own Escape
  if (!closeDrawer() && !viewer.hidden) showResume(false);
});

// Model picker: a popover menu. Every option is the same model, which is the joke.
const menu = $("#model-menu");
const items = () => [...menu.querySelectorAll("button:not(:disabled)")];
menu.addEventListener("toggle", (e) => {
  const open = e.newState === "open";
  model.setAttribute("aria-expanded", open);
  if (!open) return;
  const at = model.getBoundingClientRect();
  menu.style.top = `${at.bottom + 6}px`;
  menu.style.left = `${Math.max(12, Math.min(at.left, innerWidth - menu.offsetWidth - 12))}px`;
  menu.querySelector('[aria-checked="true"]').focus();
});
// the menu is placed once, when it opens; if the window changes size it would be left behind
addEventListener("resize", () => {
  try {
    menu.hidePopover();
  } catch {
    // it was not open
  }
});
menu.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const list = items();
  const next = list.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
  list[(next + list.length) % list.length].focus();
});
menu.addEventListener("click", (e) => {
  const item = e.target.closest("button");
  if (!item) return;
  menu.hidePopover();
  const current = menu.querySelector('[aria-checked="true"]');
  if (item === current) return;
  if (item.dataset.model !== "pro") {
    // Pro Max is never actually selected: the reply explains you were moved back
    current.setAttribute("aria-checked", "false");
    item.setAttribute("aria-checked", "true");
    $("#model-name").textContent = item.querySelector("b").textContent;
  }
  app.classList.remove("empty");
  enqueue((id) => {
    const el = bubble("bot");
    log.append(...log.querySelectorAll(".follow")); // keep the suggestions last
    return stream(el, MODELS[item.dataset.model], id);
  });
});

// Résumé viewer. The page is public/resume.svg, made from the PDF by `npm run resume`.
const viewer = $("#viewer");
const viewerCoversChat = matchMedia("(max-width: 1100px)");
const ASK = box.placeholder;
let zoom = 1;
let cameFrom = null;

function setZoom(to) {
  zoom = Math.min(3, Math.max(1, to));
  viewer.style.setProperty("--zoom", zoom);
  $("#zoom-out").disabled = zoom === 1;
  $("#zoom-in").disabled = zoom === 3;
}

function showResume(show, from) {
  if (viewer.hidden === !show) return;
  viewer.hidden = !show;
  box.placeholder = show ? "Ask about the résumé" : ASK;
  if (!show) return cameFrom?.focus();
  cameFrom = from;
  setZoom(1);
  if (narrow.matches) document.body.dataset.side = "closed";
  $("#viewer-close").focus();
}

// Every link to the PDF opens the viewer instead of leaving the chat. The download button
// and ctrl/cmd/shift/middle clicks keep their normal behaviour.
document.addEventListener("click", (e) => {
  const link = e.target.closest('a[href$="Safwan_Haque_Resume.pdf"]');
  if (!link || link.hasAttribute("download") || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  showResume(true, link);
});
$("#viewer-close").addEventListener("click", () => showResume(false));
$("#zoom-in").addEventListener("click", () => setZoom(zoom + 0.5));
$("#zoom-out").addEventListener("click", () => setZoom(zoom - 0.5));

// Settings. One real preference (the opening sequence, remembered on this device) and a few
// that only pretend to do something.
const settings = $("#settings");
$("#open-settings").addEventListener("click", () => {
  if (narrow.matches) document.body.dataset.side = "closed";
  settings.showModal();
});
$("#settings-close").addEventListener("click", () => settings.close());
settings.addEventListener("click", (e) => e.target === settings && settings.close()); // click on the backdrop
settings.addEventListener("close", () => $("#open-settings").focus()); // Safari does not hand focus back by itself

const introSwitch = $("#set-intro");
introSwitch.checked = pref.get("intro") !== "off";
introSwitch.addEventListener("change", () => {
  pref.set("intro", introSwitch.checked ? null : "off");
  if (introSwitch.checked) session.set("intro", null); // so switching it on shows it on the next load
});

settings.addEventListener("change", (e) => {
  if (e.target.name === "theme") $("#theme-note").textContent = `Switched to ${e.target.value}. Spot the difference.`;
});

const dashSwitch = $("#set-dash");
dashSwitch.addEventListener("change", () => {
  if (dashSwitch.checked) return;
  $("#dash-note").textContent = "Turning them off…";
  setTimeout(() => {
    dashSwitch.checked = true;
    $("#dash-note").textContent = "I tried. They came back.";
  }, 900);
});

const WAKE_TRIES = ["Still asleep.", "Tried again. Nothing.", "Safwan moved slightly. False alarm.", "Please email instead."];
let wakeTries = 0;
$("#set-wake").addEventListener("click", () => {
  $("#wake-note").textContent = WAKE_TRIES[wakeTries++ % WAKE_TRIES.length];
});

$("#set-upgrade").addEventListener("click", () => {
  $("#plan-note").textContent = "Pro Max calls GPT-6 Astra. Safwan has $30 in his bank account and can't afford it.";
});
