# My schedule

A day and week planner for students. Add your timetable, then type things like `Gym 1h` and it finds a free slot.

- Plans are saved only in your browser. There is no account and no server. Only the assistant sends anything out, when you use it.
- To back up or move to another device: share icon → **Move to another device or website**.
- **Assistant** (chat icon) answers questions and suggests changes through [OpenRouter](https://openrouter.ai). You add your own key in the app; it stays in your browser. Never put a key in these files.
- Works offline after the first visit. On iPhone or iPad: Safari → Share → **Add to Home Screen**.

It is plain HTML and JavaScript with no build step. `index.html` is the app, `site-storage.js` handles saving, `site-ai.js` is the assistant, and `sw.js` makes it work offline.
