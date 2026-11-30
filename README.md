# twine-achievements

![Achievement unlocked! You've added achievements to your Twine game.](docs/achievement-toast.svg)

Console games have achievements. Why can’t your Twine game?

Reward your players for finding all nine endings to your story. Or for pressing the big red button twenty times, just to see if anything happens.

Add a little JavaScript and CSS to your Harlowe, SugarCube, or Snowman story and choose when each achievement pops up. When someone earns the last one, they get **Platinum**. Yes, someone can platinum your Twine game.

## See it in action

### The Lighthouse

One choice, two endings, about thirty seconds to Platinum. Pick a route, watch your first achievement pop up, then try the other route to complete the set. This is what achievements look like with the default styling.

- [Play in Harlowe](https://danieltalsky.github.io/twine-achievements/the-lighthouse/)
- [Play in SugarCube](https://danieltalsky.github.io/twine-achievements/the-lighthouse-sugarcube/)
- [Play in Snowman](https://danieltalsky.github.io/twine-achievements/the-lighthouse-snowman/)

To see how The Lighthouse works in Twine, download the `.twee` file for your format and open it with **Library → Import**. [Harlowe source](examples/the-lighthouse.twee) · [SugarCube source](examples/the-lighthouse-sugarcube.twee) · [Snowman source](examples/the-lighthouse-snowman.twee) · [Twine import guide](https://twinery.org/reference/en/story-library/creating.html)

### Impasto Pasta

Step inside a series of paintings and see what’s for dinner. Each of the nine endings serves a different Italian pasta dish, complete with an illustrated icon for your achievement list. Can you collect the whole menu?

- [Play in Harlowe](https://danieltalsky.github.io/twine-achievements/impasto-pasta/)
- [Play in SugarCube](https://danieltalsky.github.io/twine-achievements/impasto-pasta-sugarcube/)
- [Play in Snowman](https://danieltalsky.github.io/twine-achievements/impasto-pasta-snowman/)

<a id="add-your-first-achievement"></a>

## How do I put achievements in my game?

These instructions cover **Harlowe 3.3.3**, **SugarCube 2.37.3**, and **Snowman 2.1.1**.

### Install the two files and name the achievement

1. Open your story and check its format under **Story → Details**. If your version is missing, paste its format file URL into **Twine → Story Formats → Add**, then select it in **Story → Details**. [Harlowe 3.3.3 format file](https://raw.githubusercontent.com/klembot/twinejs/2.5.1/public/story-formats/harlowe-3.3.3/format.js) · [SugarCube 2.37.3 format file](https://cdn.jsdelivr.net/gh/tmedwards/sugarcube-2@v2.37.3/dist/format.js) · [Snowman 2.1.1 format file](https://videlais.github.io/story-formats-archive/official/twine2/snowman/2.1.1/format.js)
2. Paste the full JavaScript file into **Story → JavaScript** and the full CSS file into **Story → Stylesheet**. On GitHub, click **Raw** to copy each file. [JavaScript](twine-achievements.js) · [CSS](twine-achievements.css)
3. At the bottom of **Story → JavaScript**, add this definition. The `name` is what players see. The `id` connects the passage to the player’s saved unlock, so keep it stable once you publish.

   ```js
   window.achievements = window.TwineAchievements.createForTwine([
     { id: "lantern-lit", name: "The Lantern Lit", visibility: "named" }
   ]);
   ```

Pick a passage where the player earns **The Lantern Lit**, such as the ending where they relight a lighthouse lamp. Follow the passage instructions for your story format. [Harlowe passages](#harlowe-passages) · [SugarCube passages](#sugarcube-passages) · [Snowman passages](#snowman-passages)

### Harlowe passages

Add these lines to the ending. The script awards the achievement, and the link lets the player check their list.

```html
<script>window.achievements.unlock("lantern-lit");</script>
[[Achievements]]
```

Create a passage named `Achievements` and paste in the following. The timer lets Harlowe put the empty list on screen before the script fills it. The same snippet works in a menu hook that renders when the menu opens. [Harlowe passage scripts](https://twine2.neocities.org/#markup_script)

```html
## Achievements

<div data-achievements-list></div>
<script>setTimeout(() => window.achievements.renderAchievements(), 0);</script>
```

### SugarCube passages

At the bottom of **Story → JavaScript**, after the achievement definition, add this line once. SugarCube fires `:passagedisplay` when the new passage is on screen, including when a player uses Undo or loads a save. [SugarCube passage events](https://www.motoslave.net/sugarcube/2/docs/#events-navigation-event-passagedisplay)

```js
$(document).on(":passagedisplay", () => window.achievements.renderAchievements());
```

In the ending passage, award the achievement with SugarCube’s `<<run>>` macro and add a link to the list.

```text
<<run window.achievements.unlock("lantern-lit")>>
[[Achievements]]
```

Create a passage named `Achievements` with this content. The event handler fills the list every time the player visits.

```html
<h2>Achievements</h2>
<div data-achievements-list></div>
```

### Snowman passages

Add these lines to the ending. The template block awards the achievement, and the link lets the player check their list.

```html
<% window.achievements.unlock("lantern-lit"); %>
[[Achievements]]
```

Create a passage named `Achievements` and paste in the following.

```html
## Achievements

<div data-achievements-list=""></div>
```

At the bottom of **Story → JavaScript**, after the achievement definition, add this line once. Snowman fires the event after a passage appears, so the list will be ready to fill each time the player opens it. [Snowman passage events](https://videlais.github.io/snowman/2/events/passage_events/)

```js
$(window).on("sm.passage.shown", () => window.achievements.renderAchievements());
```

### Play through the ending

Choose **Build → Play** and reach the ending. On your first visit, you’ll see **Achievement unlocked: The Lantern Lit**, followed by **Platinum** because the lantern is the only achievement you’ve defined. Follow **Achievements** to see both entries unlocked. Revisit the ending and the list stays filled without repeating the toasts.

## Add more achievements

Add one entry per achievement to the array you already created in **Story → JavaScript**. Here’s how The Lighthouse defines its two endings.

```js
window.achievements = window.TwineAchievements.createForTwine([
  {
    id: "lantern-lit",
    name: "The Lantern Lit",
    visibility: "named",
    description: "Keep the lighthouse lantern burning through the storm.",
    descriptionVisibility: "unlocked"
  },
  { id: "first-light", name: "The First Light", visibility: "hidden" }
]);
```

Give each achievement a unique `id`. In the shore ending, use the unlock line for your format with `"first-light"`. If two routes earn the same achievement, use the same ID in both passages.

### Decide what players can see

The list follows definition order. A named entry shows its name followed by **(locked)** and its optional description. A hidden entry reads **Hidden Achievement** until the player earns it and reveals its name, description, and icon. In the toast-style list, a hidden entry gets a neutral question-mark icon so it takes up the same space as an illustrated entry, without giving anything away.

To show the name as a clue but keep the unlock condition a secret, use `visibility: "named"` and `descriptionVisibility: "unlocked"`, as in the lantern example above. Omit `descriptionVisibility` (or use `"always"`) to keep showing the description on named entries before unlock. Fully hidden entries never reveal the description early.

Entries default to hidden. To show names by default, pass `{ hideLocked: false }` as the second argument to `createForTwine`. An explicit `visibility` on an entry always wins.

### Add an icon and an unlock condition

Use `description` for a short instruction in the list and `icon` for an image URL. Relative URLs resolve from the published story HTML. Include the image files when you publish.

```js
window.achievements = window.TwineAchievements.createForTwine([
  {
    id: "pasta-pink-ravioli",
    name: "Pink ravioli",
    visibility: "named",
    description: "Hold the flower over the family’s table and stay for a raviolo.",
    icon: "img/achievement-icons/pink-ravioli.png"
  }
], { platinumIcon: "img/achievement-icons/platinum.png" });
```

Named icons appear dimmed while locked. Earning the achievement shows its icon in full color in the list and in its unlock toast. Omit either image option for a text-only entry or Platinum award.

### Choose whether to award Platinum

Platinum appears last. The player earns it after every achievement you define, including hidden ones. Players who already hold Platinum keep it if you add another ending later. To turn off the automatic award, pass `{ platinum: false }` as the second argument to `createForTwine`. While it’s enabled, the ID `platinum` is reserved.

## What’s worth an achievement?

**Pick a moment worth naming.** In *A Short Hike*, **Hawk Peak** marks the climb to the summit. In *Outer Wilds*, **Gone In 60 Seconds** commemorates the decidedly shorter trip of someone who dies within a minute of waking up. Look through your passages for the favor someone could decline, the ill-advised choice you secretly hope they’ll try, or the place they’ve spent the whole story trying to reach. [A Short Hike achievements](https://steamcommunity.com/achievements/1055540) · [Outer Wilds achievements](https://steamcommunity.com/achievements/753640)

**Read the name before and after the scene.** Seeing **Dinner for Two** on a list might send you looking for someone to invite. After supper, the same words can remind you who pulled up a chair. ChoiceScript lets authors write a clue before an unlock and an explanation afterward. Here, one name can do both jobs. If it gives away who’s coming to dinner, make the achievement hidden. [Achievements in ChoiceScript](https://www.choiceofgames.com/make-your-own-games/achievements-in-choicescript/)

**Make the return trip worth taking.** In his study of Xbox 360 players, Mikael Jakobsson describes pausing a movie quiz to look up answers so he could keep a streak going. Think about what someone chasing your last achievement will spend their time doing. In *The Lighthouse*, both endings offer **Try another route**. The next interesting choice is one click away, and someone who liked their first ending can leave it there. [The Achievement Machine](https://www.gamestudies.org/1101/articles/jakobsson)

## Reference

### Style the toast and list

In **Story → Stylesheet**, set `--ta-toast-background` and `--ta-toast-color` on `.ta-toast` to change its colors. The toast inherits the page font. If your Harlowe story sets its typography on `tw-story`, pass `{ toastFontSource: document.querySelector("tw-story") }` as the second argument to `createForTwine`.

Use `[data-achievements-list]` to style the container, `.ta-achievements-list` to style the list, and `.ta-achievements-list li[data-unlocked="false"]` to style locked entries.

To give every entry the same border, padding, and colors as an unlock toast, use `<div data-achievements-list="toasts"></div>`. Impasto Pasta uses this layout for its bullet-free list.

Add the `data-group-by-state` attribute to put unlocked achievements first and show a divider above each group. Each group keeps definition order. Icons have a framed background in the list and toast. To choose colors for a particular award, set `--ta-icon-light`, `--ta-icon-dark`, and `--ta-icon-rim` on its `[data-achievement-id="…"]` selector.

Each unlock toast slides up from the bottom. Players who request reduced motion see it appear in place.

### How progress is saved

The add-on reads the story’s IFID (its identifier in Twine) and saves each unlock in the player’s browser on the site hosting the story. It uses the first storage option available.

| Storage | How long unlocks last |
| --- | --- |
| Local storage | Across story restarts, reloads, and browser sessions. |
| Session storage | Across story restarts and reloads in the same tab. |
| Memory | While the current page stays open, including when players use Undo or follow a link back to the beginning. |

To test persistence, serve the published story over HTTP or HTTPS, earn an achievement, then reload and open the list again. Storage in editor previews and local `file://` pages varies by browser.

### JavaScript API

| Method on `window.achievements` | What it does |
| --- | --- |
| `unlock(id)` | Awards the achievement, queues its toast, and refreshes any visible lists. Returns `true` on the first award and `false` for a repeat, an unknown ID, or the automatic Platinum ID. |
| `isUnlocked(id)` | Returns whether the player has earned that achievement. |
| `renderAchievements(root)` | Fills each list below `root`. Omit `root` to search the whole document. |
| `resetAchievements()` | Clears this story’s saved achievements, dismisses queued unlock toasts, and refreshes visible lists. The player stays at the current passage and can earn the achievements again. |

For an integration that supplies its own story identifier, use `TwineAchievements.create({ ifid, achievements, hideLocked, platinum, platinumIcon, toastFontSource })`. The returned object provides the same methods.

### Rebuild the examples

**The Lighthouse.** From this repository, run the command for the edition you want to rebuild. Tweego needs the corresponding story format installed.

```sh
tweego -o docs/the-lighthouse/index.html examples/the-lighthouse.twee
tweego -o docs/the-lighthouse-sugarcube/index.html examples/the-lighthouse-sugarcube.twee
tweego -o docs/the-lighthouse-snowman/index.html examples/the-lighthouse-snowman.twee
```

**Impasto Pasta in SugarCube.** Build the SugarCube edition from its [editable Twee](examples/impasto-pasta-sugarcube.twee). It loads the paintings and achievement icons from `../impasto-pasta/img/` relative to its published HTML. Keep that folder alongside the SugarCube edition when hosting it.

```sh
tweego -o docs/impasto-pasta-sugarcube/index.html examples/impasto-pasta-sugarcube.twee
```

**Impasto Pasta in Harlowe and Snowman.** The original editable Twee and PNG masters live in the Impasto Pasta project. Run the publish command there, then copy the generated `index.html` and `img/` together into this repository.

| Edition | Publish command | Copy from | Copy to |
| --- | --- | --- | --- |
| Harlowe | `.\story.ps1 publish` | `dist/harlowe/` | `docs/impasto-pasta/` |
| Snowman | `.\story.ps1 publish -Format Snowman` | `dist/snowman/` | `docs/impasto-pasta-snowman/` |

GitHub Pages publishes the `docs/` folder on `main`. [GitHub Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) · [MIT license](LICENSE)
