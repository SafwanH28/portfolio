import { reply, STEPS, WAKE, MODELS, BOBATHON_PHOTO } from "./brain.js";

const $ = (s) => document.querySelector(s);
const app = $(".app");
const log = $("#log");
const form = $("#ask");
const bill = $("#bill");
const model = $("#model");
const side = $("#side");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const narrow = matchMedia("(max-width: 800px)");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const bottom = () => (log.scrollTop = log.scrollHeight);

const BACKUP_NOTE = `<p class="note">Answered by the backup model (regular expressions). The real one is offline or over budget.</p>`;

let chat = 0; // bumped on every new or opened chat, so replies still arriving for the old one stop
let seen = {}; // scripted-reply counters for this chat
let history = []; // what the API gets as context
let asked = 0;

function bubble(who) {
  const el = document.createElement("div");
  el.className = `msg ${who}`;
  log.append(el);
  return el;
}

// Model output is untrusted, so it goes in as text. Only URLs and emails become links.
const LINKABLE = /(https?:\/\/[^\s<>"]*[^\s<>".,;:!?)]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;
function render(el, text) {
  el.replaceChildren(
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
}

// The real answer, streamed into el as it arrives. Returns null if the API gave us nothing.
async function live(el, context, id) {
  let text = "";
  try {
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: context }),
      signal: AbortSignal.timeout(25_000), // a hung request falls back instead of thinking forever
    });
    if (!res.ok || !res.body) return null;
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (id !== chat) return void reader.cancel();
      text += value;
      el.className = "msg bot plain";
      render(el, text);
      bottom();
    }
  } catch {
    // network drop: keep whatever arrived, otherwise fall through to the backup
  }
  return text || null;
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
      if (id !== chat) return;
      node.parentElement.closest(BLOCKS)?.removeAttribute("hidden");
      node.data += word;
      bottom();
      await sleep(22);
    }
  }
}

// One reply at a time. A job is dropped if the visitor has moved to another chat by its turn.
let queue = Promise.resolve();
function enqueue(job) {
  const id = chat;
  queue = queue
    .then(async () => {
      if (id !== chat) return;
      log.setAttribute("aria-busy", "true");
      try {
        await job(id);
      } finally {
        if (id === chat) log.setAttribute("aria-busy", "false");
      }
    })
    .catch(console.error); // one failed reply must never block every reply after it
}

function ask(question) {
  question = question.trim().slice(0, 500);
  if (!question) return;
  app.classList.remove("empty");
  bubble("user").textContent = question;
  bottom();
  history.push({ role: "user", content: question });
  const context = history.slice(-8);
  // the first question of a visit tries to wake Safwan; after that, one line per question
  const steps = asked === 0 ? WAKE : [STEPS[asked % STEPS.length]];
  bill.textContent = `$${(++asked * 0.02).toFixed(2)}`;

  enqueue(async (id) => {
    const el = bubble("bot thinking");
    for (const [i, step] of steps.entries()) {
      if (i) await sleep(1300); // hold the previous line long enough to read
      if (id !== chat) return;
      el.textContent = step;
      bottom();
    }
    try {
      // the pause keeps the "thinking" line readable when the answer comes back instantly
      const [answer] = await Promise.all([live(el, context, id), sleep(calm ? 0 : 700)]);
      if (id !== chat) return;
      if (answer) {
        if (ASKS_ABOUT_THE_WIN.test(question) && !log.querySelector("figure")) {
          el.insertAdjacentHTML("beforeend", BOBATHON_PHOTO); // trusted: static string from brain.js
          bottom();
        }
        return history.push({ role: "assistant", content: answer });
      }
      el.className = "msg bot";
      await stream(el, reply(question, seen) + BACKUP_NOTE, id);
    } catch (err) {
      // whatever went wrong, the visitor still gets an answer instead of a stuck "thinking" line
      console.error(err);
      el.className = "msg bot";
      el.innerHTML = reply(question, seen) + BACKUP_NOTE; // trusted: static strings from brain.js
    }
    if (id === chat) history.push({ role: "assistant", content: el.textContent });
  });
}

// Opens a chat: empty for "New chat", or one of the pre-made ones from the sidebar.
function open(questions = []) {
  chat++;
  seen = {};
  history = [];
  log.replaceChildren();
  log.setAttribute("aria-busy", "false");
  for (const question of questions) {
    bubble("user").textContent = question;
    const el = bubble("bot");
    el.innerHTML = reply(question, seen); // trusted: static strings from brain.js
    history.push({ role: "user", content: question }, { role: "assistant", content: el.textContent });
  }
  app.classList.toggle("empty", !questions.length);
  log.scrollTop = 0;
  if (narrow.matches) document.body.dataset.side = "closed";
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  ask(form.elements.q.value);
  form.reset();
});

// suggestion chips, both under the text box and in the résumé viewer
document.addEventListener("click", (e) => {
  const chip = e.target.closest(".chips button");
  if (!chip) return;
  ask(chip.textContent);
  if (viewerCoversChat.matches) showResume(false); // on small screens, get out of the way of the answer
});

$(".recents").addEventListener("click", (e) => {
  if (!e.target.matches("button")) return;
  $(".recents [aria-current]")?.removeAttribute("aria-current");
  e.target.setAttribute("aria-current", "true");
  open(e.target.dataset.chat.split("|"));
});

$("#new-chat").addEventListener("click", () => {
  $(".recents [aria-current]")?.removeAttribute("aria-current");
  open();
  if (!narrow.matches) form.elements.q.focus();
});

for (const button of document.querySelectorAll(".side-toggle")) {
  button.addEventListener("click", () => {
    document.body.dataset.side = side.offsetWidth ? "closed" : "open";
  });
}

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
  if (!narrow.matches) form.elements.q.focus();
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
  enqueue((id) => stream(bubble("bot"), MODELS[item.dataset.model], id));
});

// Résumé viewer. The page is public/resume.svg, made from the PDF by `npm run resume`.
const viewer = $("#viewer");
const viewerCoversChat = matchMedia("(max-width: 1100px)");
const ASK = form.elements.q.placeholder;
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
  form.elements.q.placeholder = show ? "Ask about the résumé" : ASK;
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
const pref = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null; // storage blocked: behave as if nothing was saved
    }
  },
  set(key, value) {
    try {
      value === null ? localStorage.removeItem(key) : localStorage.setItem(key, value);
    } catch {
      // nothing to do: the choice simply will not be remembered
    }
  },
};

$("#open-settings").addEventListener("click", () => {
  if (narrow.matches) document.body.dataset.side = "closed";
  settings.showModal();
});
$("#settings-close").addEventListener("click", () => settings.close());
settings.addEventListener("click", (e) => e.target === settings && settings.close()); // click on the backdrop
settings.addEventListener("close", () => $("#open-settings").focus()); // Safari does not hand focus back by itself

const introSwitch = $("#set-intro");
introSwitch.checked = pref.get("intro") !== "off";
introSwitch.addEventListener("change", () => pref.set("intro", introSwitch.checked ? null : "off"));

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
