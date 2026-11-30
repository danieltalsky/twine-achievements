/*
 * twine-achievements 0.7.0 | MIT License
 * Copyright (c) 2026 twine-achievements contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(function (window) {
  "use strict";

  const document = window.document;
  // Keep placeholders and styles from the first release working.
  const listSelector = "[data-achievements-list], [data-achievement-journal]";
  const platinumId = "platinum";

  function createStorage(ifid) {
    const memory = new Set();
    const prefix = ifid && `twine-achievements:v1:${encodeURIComponent(ifid)}:`;
    const tiers = prefix ? ["localStorage", "sessionStorage"] : [];

    return {
      has(id) {
        if (memory.has(id)) return true;

        for (const tier of tiers) {
          try {
            if (window[tier].getItem(prefix + id) === "1") {
              return true;
            }
          } catch {
            // A browser can deny access to the storage object or to its methods.
          }
        }
        return false;
      },

      remember(id) {
        // A separate key for each ID keeps writes from replacing other unlocks.
        for (const tier of tiers) {
          try {
            const storage = window[tier];
            const key = prefix + id;
            storage.setItem(key, "1");
            if (storage.getItem(key) === "1") return;
          } catch {
            // Try the next tier if the browser prevents saving or reading the unlock.
          }
        }
        memory.add(id);
      },

      clear() {
        memory.clear();
        for (const tier of tiers) {
          try {
            const storage = window[tier];
            // Removing a key can reorder the remaining indexes.
            const keys = [];
            for (let i = 0; i < storage.length; i++) {
              const key = storage.key(i);
              if (key?.startsWith(prefix)) keys.push(key);
            }
            for (const key of keys) storage.removeItem(key);
          } catch {
            // The other storage tier may still be available.
          }
        }
      }
    };
  }

  function createIcon(src) {
    const image = document.createElement("img");
    image.className = "ta-achievement-icon";
    image.alt = "";
    image.src = src;
    return image;
  }

  function createToast(fontSource) {
    const status = document.createElement("div");
    status.className = "ta-toast";
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    document.body.append(status);

    const messages = [];
    let timer;

    function showNext() {
      timer = undefined;
      if (!messages.length) return;

      // Leave the live region empty briefly before inserting a new announcement.
      timer = window.setTimeout(() => {
        if (fontSource) {
          const font = window.getComputedStyle(fontSource);
          for (const property of ["font-family", "font-size", "font-style", "font-weight"]) {
            status.style.setProperty(`--ta-story-${property}`, font.getPropertyValue(property));
          }
        }

        const message = document.createElement("span");
        const { id, name, icon } = messages.shift();
        message.dataset.achievementId = id;
        if (icon) message.append(createIcon(icon));
        message.append(`Achievement unlocked: ${name}`);
        status.append(message);

        timer = window.setTimeout(() => {
          message.remove();
          showNext();
        }, 3500);
      }, 50);
    }

    return {
      enqueue(achievement) {
        messages.push(achievement);
        if (timer === undefined) showNext();
      },
      clear() {
        window.clearTimeout(timer);
        timer = undefined;
        messages.length = 0;
        status.replaceChildren();
      }
    };
  }

  function create({ ifid, achievements, hideLocked = true, platinum = true, platinumIcon, toastFontSource }) {
    const definitions = new Map();
    const defaultVisibility = hideLocked ? "hidden" : "named";
    for (const {
      id, name, icon, description,
      visibility = defaultVisibility, descriptionVisibility = "always"
    } of achievements) {
      if (typeof id !== "string" || !id.trim() || typeof name !== "string" || !name.trim()) {
        throw new TypeError("Each achievement needs a non-empty id and name.");
      }
      if (definitions.has(id)) {
        throw new Error(`Duplicate achievement id: ${id}`);
      }
      if (visibility !== "named" && visibility !== "hidden") {
        throw new TypeError(`Achievement "${id}" needs visibility "named" or "hidden".`);
      }
      if (descriptionVisibility !== "always" && descriptionVisibility !== "unlocked") {
        throw new TypeError(`Achievement "${id}" needs descriptionVisibility "always" or "unlocked".`);
      }
      definitions.set(id, { id, name, icon, description, visibility, descriptionVisibility });
    }

    const hasPlatinum = platinum && definitions.size > 0;
    if (hasPlatinum && definitions.has(platinumId)) {
      throw new Error('The id "platinum" is reserved for the automatic completion achievement.');
    }
    const requiredIds = hasPlatinum ? [...definitions.keys()] : [];
    if (hasPlatinum) definitions.set(platinumId, {
      id: platinumId,
      name: "Platinum",
      visibility: "named",
      description: "Unlock all other achievements.",
      icon: platinumIcon
    });

    const storage = createStorage(ifid?.trim().toUpperCase());
    const toast = createToast(toastFontSource);

    function isUnlocked(id) {
      return definitions.has(id) && storage.has(id);
    }

    function renderAchievements(root = document) {
      const targets = root.querySelectorAll(listSelector);
      if (targets.length === 0) return;

      const list = document.createElement("ul");
      list.className = "ta-achievements-list ta-journal-list";
      let unlockedCount = 0;

      for (const [id, { name, icon, description, visibility, descriptionVisibility }] of definitions) {
        const unlocked = isUnlocked(id);
        const item = document.createElement("li");
        item.dataset.unlocked = String(unlocked);
        if (unlocked) unlockedCount++;
        if (unlocked || visibility === "named") {
          item.dataset.achievementId = id;
          const entry = document.createElement("span");
          entry.className = "ta-achievement-entry";
          if (icon) entry.append(createIcon(icon));
          const label = document.createElement("span");
          label.textContent = unlocked ? name : `${name} (locked)`;
          if (description && (unlocked || descriptionVisibility !== "unlocked")) {
            const hint = document.createElement("span");
            hint.className = "ta-achievement-description";
            hint.textContent = description;
            label.append(hint);
          }
          entry.append(label);
          item.append(entry);
        } else {
          const entry = document.createElement("span");
          entry.className = "ta-achievement-entry";
          const placeholder = document.createElement("span");
          placeholder.className = "ta-achievement-icon ta-achievement-placeholder";
          placeholder.setAttribute("aria-hidden", "true");
          placeholder.textContent = "?";
          entry.append(placeholder, "Hidden Achievement");
          item.append(entry);
        }
        list.append(item);
      }

      const count = document.createElement("p");
      count.className = "ta-achievements-count ta-journal-count";
      count.textContent = `${unlockedCount} of ${definitions.size} achievements unlocked`;

      for (const target of targets) {
        const entries = list.cloneNode(true);
        if (!target.hasAttribute("data-group-by-state")) {
          target.replaceChildren(count.cloneNode(true), entries);
          continue;
        }
        const groups = document.createDocumentFragment();
        for (const [state, title] of [["true", "Unlocked"], ["false", "Locked"]]) {
          const rows = entries.querySelectorAll(`[data-unlocked="${state}"]`);
          if (!rows.length) continue;
          const heading = document.createElement("h2");
          heading.className = "ta-achievements-group";
          heading.textContent = title;
          const group = list.cloneNode(false);
          group.setAttribute("aria-label", title);
          group.append(...rows);
          groups.append(heading, group);
        }
        target.replaceChildren(count.cloneNode(true), groups);
      }
    }

    function award(id) {
      storage.remember(id);
      toast.enqueue(definitions.get(id));
    }

    function awardPlatinum() {
      if (hasPlatinum && !isUnlocked(platinumId) && requiredIds.every(isUnlocked)) {
        award(platinumId);
      }
    }

    function unlock(id) {
      if (hasPlatinum && id === platinumId) return false;
      if (!definitions.has(id) || isUnlocked(id)) return false;

      award(id);
      awardPlatinum();
      renderAchievements();
      return true;
    }

    awardPlatinum();
    return Object.freeze({
      unlock,
      isUnlocked,
      resetAchievements() {
        storage.clear();
        toast.clear();
        renderAchievements();
      },
      renderAchievements,
      renderJournals: renderAchievements
    });
  }

  function createForTwine(achievements, options = {}) {
    const storyData = document.querySelector("tw-storydata[ifid]");
    return create({ ...options, achievements, ifid: storyData?.getAttribute("ifid") });
  }

  window.TwineAchievements = Object.freeze({ create, createForTwine });
})(window);
