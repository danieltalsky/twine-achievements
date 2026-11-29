/*
 * twine-achievements 0.2.0 | MIT License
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
              memory.add(id);
              return true;
            }
          } catch {
            // A browser can deny access to the storage object or to its methods.
          }
        }
        return false;
      },

      remember(id) {
        memory.add(id);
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
      }
    };
  }

  function createToast(fontSource) {
    const status = document.createElement("div");
    status.className = "ta-toast";
    status.setAttribute("role", "status");
    status.setAttribute("aria-atomic", "true");
    document.body.append(status);

    const messages = [];
    let showing = false;

    function showNext() {
      showing = messages.length > 0;
      if (!showing) return;

      // Leave the live region empty briefly before inserting a new announcement.
      window.setTimeout(() => {
        if (fontSource) {
          const font = window.getComputedStyle(fontSource);
          for (const property of ["font-family", "font-size", "font-style", "font-weight"]) {
            status.style.setProperty(`--ta-story-${property}`, font.getPropertyValue(property));
          }
        }

        const message = document.createElement("span");
        message.textContent = messages.shift();
        status.append(message);

        window.setTimeout(() => {
          message.remove();
          showNext();
        }, 3500);
      }, 50);
    }

    return (name) => {
      messages.push(`Achievement unlocked: ${name}`);
      if (!showing) showNext();
    };
  }

  function create({ ifid, achievements, hideLocked = true, platinum = true, toastFontSource }) {
    const definitions = new Map();
    const defaultVisibility = hideLocked ? "hidden" : "named";
    for (const { id, name, visibility = defaultVisibility } of achievements) {
      if (typeof id !== "string" || !id.trim() || typeof name !== "string" || !name.trim()) {
        throw new TypeError("Each achievement needs a non-empty id and name.");
      }
      if (definitions.has(id)) {
        throw new Error(`Duplicate achievement id: ${id}`);
      }
      if (visibility !== "named" && visibility !== "hidden") {
        throw new TypeError(`Achievement "${id}" needs visibility "named" or "hidden".`);
      }
      const lockedName = visibility === "named" ? `${name} (locked)` : "Undiscovered achievement";
      definitions.set(id, { name, lockedName });
    }

    const hasPlatinum = platinum && definitions.size > 0;
    if (hasPlatinum && definitions.has(platinumId)) {
      throw new Error('The id "platinum" is reserved for the automatic completion achievement.');
    }
    const requiredIds = hasPlatinum ? [...definitions.keys()] : [];
    if (hasPlatinum) definitions.set(platinumId, {
      name: "Platinum",
      lockedName: "Platinum (unlock all other achievements)"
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

      for (const [id, { name, lockedName }] of definitions) {
        const unlocked = isUnlocked(id);
        const item = document.createElement("li");
        item.dataset.unlocked = String(unlocked);
        if (unlocked) {
          unlockedCount++;
          item.textContent = name;
        } else {
          item.textContent = lockedName;
        }
        list.append(item);
      }

      const count = document.createElement("p");
      count.className = "ta-achievements-count ta-journal-count";
      count.textContent = `${unlockedCount} of ${definitions.size} achievements unlocked`;

      for (const target of targets) {
        target.replaceChildren(count.cloneNode(true), list.cloneNode(true));
      }
    }

    function award(id) {
      storage.remember(id);
      toast(definitions.get(id).name);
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
