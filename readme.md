# safwanhaque

Personal site, built as "SafwanGPT": a black chat app that answers questions about Safwan.
Plain HTML, CSS and JS bundled with Vite, plus one Vercel function that calls OpenAI.

```sh
npm install
npm run dev      # the page only; questions get the scripted backup answers
vercel dev       # the page plus /api/chat, for real answers locally
npm test         # routing, sidebar chats, the API handler and its injection defences (OpenAI is stubbed)
npm run redteam  # attacks a running site with real prompt injections (needs a key)
npm run resume   # re-make public/resume.svg after replacing the résumé PDF
npm run build    # production build → dist/
```

## How it answers

- `knowledge.js` is the knowledge base: every fact the bot may use. Edit it to change what
  the real model knows. It is sent to OpenAI with each question, so keep it public-safe.
- `api/chat.js` attaches the knowledge base and the bot's instructions, forwards the
  question to OpenAI, and streams the answer back.
- `brain.js` holds scripted answers. They fill the pre-made chats in the sidebar and take
  over when the API is unavailable. The facts are duplicated from `knowledge.js`, so
  update both.

## Chats

A visitor's own questions become a chat at the top of the sidebar. Chats live in memory
(`main.js`), so switching between them loses nothing but reloading starts over. While an
answer is being written, the send button stops it. Under each finished answer are copy and
thumbs buttons, plus follow-up questions from `FOLLOW_UPS` in `brain.js`.

## Settings

The account button at the bottom of the sidebar opens a settings dialog. One setting is
real: "Opening sequence" turns the intro off for that visitor, remembered in their browser
(`public/boot.js` applies it before first paint). Left on, it plays once per visit. The rest are jokes.

## The résumé viewer

Any link to `public/Safwan_Haque_Resume.pdf` opens the résumé in a panel beside the chat
(full screen below 1100px), with zoom, download, and suggested questions. The page shown
is `public/resume.svg`, a vector copy made from the PDF by `npm run resume`. To update the
résumé: replace the PDF, run `npm run resume`, and update `knowledge.js` and `brain.js`.

## Security

The model is never given anything secret. The API key stays in the server function's
environment, and the knowledge base is public facts. So a successful jailbreak can only
make the bot misbehave for the person doing it. On top of that, in `api/chat.js`:

1. **Who can call it:** same-origin POSTs only, bodies under 16 KB, 20 questions per IP
   per 10 minutes (in memory, so a speed bump; the OpenAI spend cap is the real limit).
2. **What a visitor controls:** short `user`/`assistant` text. Roles are whitelisted, the
   last 8 turns are kept, each is length-capped.
3. **Input guard:** obvious attempts to extract or override the instructions never reach
   the model. They get a joke "leaked prompt" instead, and are dropped from later context.
4. **Sandwich:** the rules are restated after the visitor's text.
5. **Output guard:** the reply is scanned as it streams, with a short tail held back. If
   it starts quoting the instructions (a canary string and a few marker phrases), it is
   cut off before that text is sent.

In the browser, visitor text and model text are inserted as text, never as HTML, and only
`http(s)` and `mailto` links are made clickable. `vercel.json` sets a strict
Content-Security-Policy (no inline scripts or styles) and the usual hardening headers.

`npm test` covers all of the above with OpenAI stubbed. `npm run redteam` fires 17 real
injection attempts at a running site (it needs a key and costs a few cents).

## Turning on real answers

1. Create an OpenAI API key and set a monthly spend limit on it.
2. Add it to the Vercel project as `OPENAI_API_KEY` for Production and Development
   (`vercel env add OPENAI_API_KEY`, or in the dashboard), then redeploy.
3. `vercel dev` then picks it up by itself. It reads the project's Development variables
   from Vercel and does not pass `.env.local` to the function.

`OPENAI_MODEL` is optional and overrides the default model set in `api/chat.js`.
