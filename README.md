# twine-achievements

Nobody needs proof that they returned an imaginary butter dish. Plenty of us would take a detour to earn it anyway. Give your players a few wonderfully pointless things to collect and they’ll have a reason to open your story again, pick the other path, and see what they missed.

The **Achievements** list remembers what they’ve found every time they start again and keeps the other endings a surprise. You can reward a secret room or a small kindness along the way, too. Find everything and there’s even **Platinum**.

## Try it in a story

- **The Lighthouse** is about as small as a game with achievements gets. Make one choice, reach one of two endings, and open **Achievements**. Then try the other route and see the list fill in. [Play The Lighthouse](https://danieltalsky.github.io/twine-achievements/the-lighthouse/)
- **Impasto Pasta** is a longer, illustrated adventure about a stroll that gets very strange before dinner. There are nine endings to find. See if you can make it to every supper, and keep an eye out for that butter dish. [Play Impasto Pasta](https://danieltalsky.github.io/twine-achievements/impasto-pasta/)

## Give your story its first achievement

Pick one ending you want to reward. Use the lighthouse ending below as a model for any passage in your story. Everything you need is in two files and a few lines to copy.

1. Open a story that uses **Harlowe 3.3.3**. You can check under **Story → Details**. If that version is missing, see [how to add it](#harlowe-version) below.
2. Open each file below. On GitHub, click **Raw**, then copy the whole file. Paste the JavaScript into **Story → JavaScript** and the CSS into **Story → Stylesheet**. [JavaScript](twine-achievements.js) · [CSS](twine-achievements.css)
3. Paste these lines at the bottom of **Story → JavaScript**. The `name` is what players will see. The `id` is how the story remembers the achievement, so keep it the same once players have started earning it.

   ```js
   window.achievements = window.TwineAchievements.createForTwine([
     { id: "lantern-lit", name: "The Lantern Lit" }
   ]);
   ```

4. Open the passage where the player earns the achievement and paste this line at the end. Use the same `id` you chose above.

   ```html
   <script>window.achievements.unlock("lantern-lit");</script>
   ```

5. Choose **Build → Play** and reach that passage. You should see **Achievement unlocked: The Lantern Lit**. Revisit the passage and the message will stay quiet.

## Show players what they’ve earned

Make a passage named `Achievements` and paste in these lines.

```html
## Achievements

<div data-achievements-list></div>
<script>setTimeout(() => window.achievements.renderAchievements(), 0);</script>
```

Put `[[Achievements]]` wherever you want players to open the list. Play the story again and follow the link. The list shows what you’ve earned and how much is still out there to find.

To add more achievements, give each one its own line in the setup, with a comma between entries. Give each achievement a different `id`, then paste an unlock line into the appropriate passage. If two routes earn the same achievement, use the same `id` on both routes.

If you’d like to look at a finished story in Twine, use **Library → Import** to open the Lighthouse example. It already has the add-on, two endings, and an Achievements passage. [Importable Lighthouse example](examples/the-lighthouse.twee) · [Twine import instructions](https://twinery.org/reference/en/story-library/creating.html)

## Reference

### Harlowe version

The add-on is written for **Harlowe 3.3.3**. If that version is missing, copy the format file URL into **Twine → Story Formats → Add**, then select the format in **Story → Details**. The unlock line uses Harlowe’s passage scripts. The short timer in the Achievements passage waits for Harlowe to put the empty list on screen before filling it. You can also use those lines in a menu or a hook that renders as the menu opens. [Harlowe 3.3.3 format file](https://raw.githubusercontent.com/klembot/twinejs/2.5.1/public/story-formats/harlowe-3.3.3/format.js) · [Adding a story format](https://twinery.org/reference/en/story-formats/adding.html) · [Harlowe passage scripts](https://twine2.neocities.org/#markup_script)

### Options and styling

The list keeps the order in which you define achievements. It shows undiscovered entries without their names by default. Platinum appears last and requires every achievement you’ve defined, including optional ones. Its message follows the final achievement’s message. Players who already have Platinum keep it if you add more achievements later.

Pass a second argument to `createForTwine` to show locked names with `{ hideLocked: false }` or to switch off Platinum with `{ platinum: false }`. The ID `platinum` is reserved while automatic Platinum is enabled.

Use Story Stylesheet to style `[data-achievements-list]`, `.ta-achievements-list`, or `.ta-achievements-list li[data-unlocked="false"]`. Set `--ta-toast-background` and `--ta-toast-color` to change the message colors. By default the message inherits the page font. Use `toastFontSource: document.querySelector("tw-story")` to match typography set on the Harlowe story itself.

### How progress is saved

Achievements are stored by the story’s IFID and kept in the reader’s browser for the site on which they’re playing. The add-on tries `localStorage`, then `sessionStorage`, then memory. Local storage survives closing and reopening the browser. Session storage survives reloads and restarts within the same tab. Memory keeps progress while the current page stays open, including when players use Undo or follow a link back to the beginning. For reliable reload testing, serve the published HTML over HTTP or HTTPS. Storage behavior for `file://` and editor previews can vary by browser.

When testing a published story, earn an achievement, revisit its passage, and look for a single message. Reload or restart the story and check the list again. When both storage APIs are blocked, check that progress still appears as you explore within the current page.

### JavaScript API

- `unlock(id)` returns `true` on the first award and `false` for a repeat, an unknown ID, or the automatic Platinum ID.
- `isUnlocked(id)` checks whether an achievement has been earned.
- `renderAchievements(root)` fills the achievements lists below `root`, which defaults to the document. A first unlock also refreshes lists already on the page.

For other story formats, call `TwineAchievements.create({ ifid, achievements, hideLocked, platinum, toastFontSource })` with an explicit story IFID. Use the same methods from that format’s passage or menu code.

### Rebuild the examples

- With Tweego and Harlowe 3.3.3 installed, run `tweego -o docs/the-lighthouse/index.html examples/the-lighthouse.twee` from this repository to rebuild The Lighthouse.
- Run `.\story.ps1 publish` in the Impasto Pasta project. Copy `dist/harlowe/index.html` and `dist/harlowe/img/` together to `docs/impasto-pasta/`. Its editable Twee and PNG masters live in the Impasto Pasta project.

GitHub Pages publishes the `docs/` folder on `main`. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [MIT license](LICENSE)
