# Our Little Forever · New Year 2027

A static, interactive New Year story built with React, TypeScript, Vite, Three.js, React Three Fiber, Framer Motion, Zustand, and Tailwind CSS. Chapter progress and sound preferences are stored in the browser, so there is no backend or account setup.

## Run locally

```sh
npm install
npm run dev
```

`npm run build` type-checks the app and creates the production site in `dist/`. `npm run preview` serves that build locally. Deploy the `dist/` output to Vercel or Netlify as a Vite app.

## Personalize the story

Edit **`src/config/loveStory.ts`**. Names, dates, memory cards, appreciation notes, garden messages, chapter messages, the final letter, theme colors, and optional music all live there.

- Set `girlfriendName` and `myName` to the names you want to use.
- Add real dates to `relationshipStartDate`, `firstMeetingDate`, and each memory's `date`. Empty or “Add your date” values are intentional prompts.
- Edit each item in `memories` with your own title, description, and note. The starter text does not claim specific events happened.
- Put photos in `public/photos/` and set a memory's `photo` to a path such as `/photos/first-walk.jpg`.
- Replace the eight `appreciationMessages` and five `hiddenMessages` with your own words.
- Edit `finalLetter` to change the letter. Separate paragraphs with a blank line.
- To add background music, copy a royalty-free or personally supplied audio file to `public/audio/` and set `backgroundMusic` to its public path, for example `/audio/our-song.mp3`. The app fades it in after the opening button is clicked and fades it out when muted. Leave the value empty to use only the gentle generated interaction chimes.
- A memory can also include an `audio` path for an optional clip, such as `/audio/voice-note.mp3`.

The browser remembers the current chapter and discovered items in local storage. Use **Replay our story** at the end to clear story progress, or clear the `our-little-forever-progress` local storage key in the browser.

## Notes

The New Year clock targets midnight on January 1, 2027 in Asia/Kolkata. Before then, the live countdown is shown; the celebration can also be started with a short countdown so nobody has to wait. The experience uses procedural visuals and does not require paid assets.
