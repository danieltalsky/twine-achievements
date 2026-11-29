# twine-achievements

*Pop-up achievements for Twine games*

You wrote a whole ending for the one player who would follow a suspicious goose. Give that player **Goose Accomplice**. They’ve earned it.

Drop two files into your Harlowe or Snowman story and start naming achievements. Put a few on the list for players to chase. Keep the goose a surprise. Unlocks carry over when players start again, so yes, they can go for **Platinum**.

## Try it in a story

- **The Lighthouse** is about as small as a game with achievements gets. Make one choice, reach one of two endings, and open **Achievements**. Then try the other route and see the list fill in. [Play in Harlowe](https://danieltalsky.github.io/twine-achievements/the-lighthouse/) · [Play in Snowman](https://danieltalsky.github.io/twine-achievements/the-lighthouse-snowman/)
- **Impasto Pasta** is a longer, illustrated adventure about a stroll that gets very strange before dinner. Each of its nine endings serves a different supper. How many can you find? [Play in Harlowe](https://danieltalsky.github.io/twine-achievements/impasto-pasta/) · [Play in Snowman](https://danieltalsky.github.io/twine-achievements/impasto-pasta-snowman/)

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

## Use Snowman

In a **Snowman 2.1.1** story, paste the same JavaScript, CSS, and achievement definitions. At the bottom of Story JavaScript, after creating `window.achievements`, add a handler to fill the list after each passage appears.

```js
$(window).on("sm.passage.shown", () => window.achievements.renderAchievements());
```

In the passage that earns an achievement, use a Snowman template block.

```html
<% window.achievements.unlock("lantern-lit"); %>
```

Put `<div data-achievements-list></div>` in your Achievements passage. The handler fills it whenever players visit. The Snowman Lighthouse example includes both endings, the list, and a restart button. [Importable Snowman example](examples/the-lighthouse-snowman.twee) · [Snowman passage events](https://videlais.github.io/snowman/2/events/passage_events/)

## What’s worth an achievement?

**Pick a moment worth naming.** In *A Short Hike*, **Hawk Peak** marks the climb to the summit. In *Outer Wilds*, **Gone In 60 Seconds** commemorates the decidedly shorter trip of someone who dies within a minute of waking up. Both names give the player a story to tell. Look through your passages for the favor someone could decline, the ill-advised choice you secretly hope they’ll try, or the place they’ve spent the whole story trying to reach. [A Short Hike achievements](https://steamcommunity.com/achievements/1055540) · [Outer Wilds achievements](https://steamcommunity.com/achievements/753640)

**Read the name before and after the scene.** Imagine seeing **Dinner for Two** before you’ve earned it. You might look for someone to invite. After supper, the same words can remind you who pulled up a chair. ChoiceScript lets authors give a clue before an unlock and explain it afterward. Here, a named achievement can do both jobs with a few words. If the name gives away who’s coming to dinner, make that achievement hidden. [Achievements in ChoiceScript](https://www.choiceofgames.com/make-your-own-games/achievements-in-choicescript/)

**Let the reader decide on a second trip.** In his study of Xbox 360 players, Mikael Jakobsson describes the lengths a list could lead him to. He found himself pausing a movie quiz to look up answers so he could keep a streak going. Think about what someone chasing your last achievement will actually spend their time doing. In *The Lighthouse*, both endings offer **Try another route**. The next interesting choice is one click away, and someone who liked their first ending can leave it there. [The Achievement Machine](https://www.gamestudies.org/1101/articles/jakobsson)

## Reference

### Harlowe version

The add-on is written for **Harlowe 3.3.3**. If that version is missing, copy the format file URL into **Twine → Story Formats → Add**, then select the format in **Story → Details**. The unlock line uses Harlowe’s passage scripts. The short timer in the Achievements passage waits for Harlowe to put the empty list on screen before filling it. You can also use those lines in a menu or a hook that renders as the menu opens. [Harlowe 3.3.3 format file](https://raw.githubusercontent.com/klembot/twinejs/2.5.1/public/story-formats/harlowe-3.3.3/format.js) · [Adding a story format](https://twinery.org/reference/en/story-formats/adding.html) · [Harlowe passage scripts](https://twine2.neocities.org/#markup_script)

### Options and styling

Set `visibility` on an achievement to choose what readers see before they earn it. Here’s the setup for the two lighthouse endings.

```js
window.achievements = window.TwineAchievements.createForTwine([
  { id: "lantern-lit", name: "The Lantern Lit", visibility: "named" },
  { id: "first-light", name: "The First Light", visibility: "hidden" }
]);
```

The list starts with **The Lantern Lit (locked)** and **Undiscovered achievement**. Reach the shore and the second entry becomes **The First Light**. Both kinds count toward completion. If you leave out `visibility`, the name stays hidden by default. Pass `{ hideLocked: false }` as the second argument to `createForTwine` to make unspecified entries named. Each explicit `visibility` takes precedence over that setting.

The list keeps the order in which you define achievements. Platinum appears last and requires every achievement you’ve defined, including optional ones. Its message follows the final achievement’s message. Players who already have Platinum keep it if you add more achievements later. Use `{ platinum: false }` to switch it off. The ID `platinum` is reserved while automatic Platinum is enabled.

Use Story Stylesheet to style `[data-achievements-list]`, `.ta-achievements-list`, or `.ta-achievements-list li[data-unlocked="false"]`. Set `--ta-toast-background` and `--ta-toast-color` to change the message colors. By default the message inherits the page font. Use `toastFontSource: document.querySelector("tw-story")` to match typography set on the Harlowe story itself.

### How progress is saved

Achievements are stored by the story’s IFID and kept in the reader’s browser for the site on which they’re playing. The add-on tries `localStorage`, then `sessionStorage`, then memory. Local storage survives closing and reopening the browser. Session storage survives reloads and restarts within the same tab. Memory keeps progress while the current page stays open, including when players use Undo or follow a link back to the beginning. For reliable reload testing, serve the published HTML over HTTP or HTTPS. Storage behavior for `file://` and editor previews can vary by browser.

When testing a published story, earn an achievement, revisit its passage, and look for a single message. Reload or restart the story and check the list again. When both storage APIs are blocked, check that progress still appears as you explore within the current page.

### JavaScript API

- `unlock(id)` returns `true` on the first award and `false` for a repeat, an unknown ID, or the automatic Platinum ID.
- `isUnlocked(id)` checks whether an achievement has been earned.
- `renderAchievements(root)` fills the achievements lists below `root`, which defaults to the document. A first unlock also refreshes lists already on the page.

For integrations that supply their own story identifier, call `TwineAchievements.create({ ifid, achievements, hideLocked, platinum, toastFontSource })` with an explicit IFID. Use the same methods from that format’s passage or menu code.

### Rebuild the examples

- With Tweego and Harlowe 3.3.3 installed, run `tweego -o docs/the-lighthouse/index.html examples/the-lighthouse.twee` from this repository to rebuild The Lighthouse.
- With Tweego and [Snowman 2.1.1](https://videlais.github.io/story-formats-archive/official/twine2/snowman/2.1.1/format.js) installed, run `tweego -o docs/the-lighthouse-snowman/index.html examples/the-lighthouse-snowman.twee` to rebuild the Snowman edition.
- Run `.\story.ps1 publish` in the Impasto Pasta project. Copy `dist/harlowe/index.html` and `dist/harlowe/img/` together to `docs/impasto-pasta/`. Its editable Twee and PNG masters live in the Impasto Pasta project.
- Run `.\story.ps1 publish -Format Snowman` in that same project. Copy `dist/snowman/index.html` and `dist/snowman/img/` together to `docs/impasto-pasta-snowman/`.

GitHub Pages publishes the `docs/` folder on `main`. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [MIT license](LICENSE)
