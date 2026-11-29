# twine-achievements

Give players a journal of the endings they’ve found across playthroughs and a Platinum achievement for finding them all. Version 0.1.0 supports Harlowe 3.3.3 and ships as two paste-in files with no dependencies. [MIT license](LICENSE)

Play both examples in your browser. [The Lighthouse](https://danieltalsky.github.io/twine-achievements/the-lighthouse/) · [Impasto Pasta](https://danieltalsky.github.io/twine-achievements/impasto-pasta/)

## From paste to first unlock

1. In Twine, create a story and select **Harlowe 3.3.3** under **Story → Details**. If it’s missing, copy the format URL into **Twine → Story Formats → Add**. [Harlowe 3.3.3 format file](https://raw.githubusercontent.com/klembot/twinejs/2.5.1/public/story-formats/harlowe-3.3.3/format.js) · [Adding a story format](https://twinery.org/reference/en/story-formats/adding.html)
2. Paste the full JavaScript file into **Story → JavaScript** and the full CSS file into **Story → Stylesheet**. [JavaScript](twine-achievements.js) · [CSS](twine-achievements.css)
3. At the end of **Story JavaScript**, add the definitions below. Keep the `id` stable after publishing. You can change the displayed `name` without losing the unlock.

   ```js
   window.achievements = window.TwineAchievements.createForTwine([
     { id: "lantern-lit", name: "The Lantern Lit" },
     { id: "first-light", name: "The First Light" }
   ], { toastFontSource: document.querySelector("tw-story") });
   ```

4. Name the starting passage `Start` and give it this text.

   ```twine
   A storm has put out the lighthouse lamp. The tide is still coming in.

   [[Climb the tower->Tower]]
   [[Walk down to the shore->Shore]]
   [[Open the journal->Journal]]
   ```

5. Create `Tower` and `Shore`. Each passage uses a Harlowe passage script to award one ending when the passage renders. Use the same ID anywhere two routes award the same achievement. [Harlowe manual, HTML script tag](https://twine2.neocities.org/#markup_script)

   **Tower**

   ```twine
   <script>window.achievements.unlock("lantern-lit");</script>
   You coax the lamp back to life. A fishing boat answers with a flash from the bay.

   [[Open the journal->Journal]]
   [[Try another route->Start]]
   ```

   **Shore**

   ```twine
   <script>window.achievements.unlock("first-light");</script>
   You guide the last boat in with a hand lantern. By the time it docks, the sky is pale.

   [[Open the journal->Journal]]
   [[Try another route->Start]]
   ```

6. Create `Journal`. The timer lets Harlowe finish inserting the passage before the library fills the journal. You can put the same markup in a menu or a Harlowe hook that renders when the menu opens.

   ```twine
   ## Ending journal

   <div data-achievement-journal></div>
   <script>setTimeout(() => window.achievements.renderJournals(), 0);</script>

   [[Try another route->Start]]
   (link: "Restart story")[(restart:)]
   ```

7. Use **Build → Play**, then choose **Climb the tower**. You should see a brief announcement for **The Lantern Lit**. Open the journal to see the unlocked ending, an undiscovered entry, and the Platinum goal. [Publishing a Twine story](https://twinery.org/reference/en/publishing/publishing.html)

The same story is available as [The Lighthouse.twee](examples/the-lighthouse.twee), including the pasted code. Use **Library → Import** in a Twine version that supports Twee import. The imported story needs the Harlowe 3.3.3 format installed. [Twine import instructions](https://twinery.org/reference/en/story-library/creating.html)

To refresh the Pages build with Tweego and Harlowe 3.3.3 installed, run `tweego -o docs/the-lighthouse/index.html examples/the-lighthouse.twee` from this repository.

## Journal and toast options

The journal lists achievements in definition order and hides their names until unlocked. To show locked names, add `hideLocked: false` to the options next to `toastFontSource`. Style `[data-achievement-journal]`, `.ta-journal-list`, or `.ta-journal-list li[data-unlocked="false"]` in Story Stylesheet. The toast uses the typography from `toastFontSource` or inherits the page font when that option is omitted. Set `--ta-toast-background` and `--ta-toast-color` in Story Stylesheet to change its colors.

Platinum appears at the end of the journal and unlocks automatically when every defined achievement is earned, including any optional achievements you define. Its toast follows the final achievement’s toast. Use `isUnlocked("platinum")` to check it. To turn it off, set `platinum: false` in the options. With Platinum enabled, `platinum` is reserved and cannot be awarded manually. Players keep Platinum if more achievements are introduced in a later story update.

`unlock(id)` returns `true` on a first unlock and `false` for a repeat, an unknown ID, or the automatic Platinum ID. `isUnlocked(id)` checks progress. `renderJournals(root)` fills journal placeholders below `root`, which defaults to the document. A first unlock also refreshes journals already on the page. For other formats, use `TwineAchievements.create({ ifid, achievements, hideLocked, platinum, toastFontSource })` with an explicit story IFID and call these same methods from the format’s own passage or menu code.

## Persistence and playtesting

Progress belongs to the story’s IFID in the current browser and site origin. A normal reload, Harlowe Undo, and a restart preserve achievements when browser storage is available. For reliable reload testing, use a published HTML file served over HTTP or HTTPS. Storage for `file://` and editor previews depends on the browser and how the preview is opened.

The library tries `localStorage` first. If saving fails, it tries `sessionStorage`, which handles reloads and restarts within the same tab. If both fail or Twine supplies no IFID, the library remembers unlocks for the life of the page. In that case, use **Try another route** to preserve unlocks while exploring. Reloading the page discards memory-only progress.

- Open a fresh copy of the lighthouse story. Unlock **The Lantern Lit**, wait for the toast to clear, use Harlowe’s Undo arrow, and choose the tower again. The journal should still show one unlocked achievement and the toast should stay quiet.
- Reload the published page, open the journal, and use **Restart story**. The start passage should return with Harlowe’s turn history cleared. Open the journal again and confirm the same ending remains unlocked. Choose the shore to earn the second ending and Platinum. Load the same URL in a fresh tab to check that all three remain unlocked with `localStorage`.
- With both storage APIs blocked, open the story in a fresh page, unlock an ending, and use **Try another route** to revisit it. You should still be able to navigate, see the unlock in the journal, and revisit quietly within the page.

## Impasto Pasta demo

The [Impasto Pasta demo build](docs/impasto-pasta/index.html) bundles version 0.1.0. Open **Journal** beside **Reset** as you explore. Both routes to Frank’s supper share `pasta-franks-marinara`. The nine suppers and `return-butter-dish` together earn Platinum. The editable Twee and PNG masters are in the Impasto Pasta project.

To refresh the demo, run `.\story.ps1 publish` from the Impasto Pasta project and copy the resulting `dist/harlowe/index.html` and `dist/harlowe/img/` together into `docs/impasto-pasta/`. GitHub Pages republishes both demos when updates are pushed to `main` with `docs/` as the publishing source. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
