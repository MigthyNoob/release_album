const playIcon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';

const template = document.createElement("template");
template.innerHTML = `
<style>
    :host {
        --base: #af6527;
        --hover: #e27e31;
        display: block;
        color: var(--base);
        font-family: inherit;
        font-weight: 600;
        text-transform: uppercase;
    }

    * { box-sizing: border-box; }

    .player {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
        width: 100%;
        padding: 1rem;
        background: #111111de;
        border-radius: 2.75rem;
    }

    .play {
        display: grid;
        place-items: center;
        flex: none;
        width: 2.75rem;
        height: 2.75rem;
        padding: 0;
        color: var(--base);
        background: transparent;
        border: 1px solid var(--base);
        border-radius: 50%;
        cursor: pointer;
        transition: color 0.15s ease, border-color 0.15s ease, background 0.15s ease;
    }

    .play svg { width: 1.1rem; height: 1.1rem; fill: currentColor; }

    .play:hover, .play:focus-visible {
        color: var(--hover);
        border-color: var(--hover);
        background: rgba(226, 126, 49, 0.1);
    }

    .timeline { flex: 1 1 10rem; min-width: 0; display: flex; }

    input[type="range"] {
        width: 100%;
        margin: 0;
        accent-color: var(--base);
        cursor: pointer;
        outline-color: var(--hover);
    }

    input[type="range"]:hover { accent-color: var(--hover); }
</style>

<div class="player" role="group" aria-label="Музичний програвач">
    <div class="timeline">
        <input class="seek" type="range" min="0" max="0" value="0" disabled aria-hidden="true">
    </div>

    <button class="play" type="button" aria-label="Відтворити">${playIcon}</button>
</div>
`;

class MusicPlayer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this.shadowRoot
      .querySelector(".play")
      .addEventListener("click", () => this._redirect());
  }

  _redirect() {
    const url = this.getAttribute("src") || this.getAttribute("href");
    if (url) window.open(url, "_blank");
  }
}

if (!customElements.get("music-player")) {
  customElements.define("music-player", MusicPlayer);
}



/*  K-Rain */

const DROPLET_COUNT = 44;
const DROPLET_SPEED = 0.25; // base percentage of the container height per frame

function dropSpeed() {
  return DROPLET_SPEED * (0.6 + Math.random() * 0.8);
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function charRange(from, to) {
  return Array.from({ length: to - from + 1 }, (_, i) =>
    String.fromCharCode(from + i)
  ).join("");
}

// Printable ASCII (codes 33-126) from https://www.ascii-code.com/,
// plus common printable symbols from its Windows-1252 extended table.
const ASCII_SYMBOLS = charRange(33, 126);
const EXTENDED_SYMBOLS = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ¡¢£¤¥¦§©«¬®°±µ¶·»¿×÷";

// Script characters from https://www.ascii-code.com/characters/*
// (combining vowel marks are left out so each droplet renders on its own).
const HEBREW_SYMBOLS = charRange(0x05d0, 0x05ea) + "־׀׃׳״";
const ARABIC_SYMBOLS = charRange(0x0621, 0x064a) + "،؛؟ٹپچڈڑژکگںھہے";
const CYRILLIC_SYMBOLS = charRange(0x0400, 0x045f) + "Ґґ";
const GREEK_SYMBOLS =
  charRange(0x0391, 0x03a9) +
  charRange(0x03b1, 0x03c9) +
  "ΆΈΉΊΌΎΏάέήίόύώΐΰϊϋΪΫͺ΄΅";

const SYMBOLS =
  ASCII_SYMBOLS +
  EXTENDED_SYMBOLS +
  HEBREW_SYMBOLS +
  ARABIC_SYMBOLS +
  CYRILLIC_SYMBOLS +
  GREEK_SYMBOLS;

function droplet() {
  return SYMBOLS[getRandomInt(0, SYMBOLS.length - 1)];
}

function vector() {
  return [getRandomInt(0, 100), 0];
}

// Attach droplets to the container once: one span per droplet, reused on recycle.
function cloud(container) {
  return (droplets) => {
    droplets.forEach(({ symbol, position, element }) => {
      element.dataset.symbol = symbol;
      element.style.left = `${position[0]}%`;
      element.style.top = `${position[1]}%`;
      container.appendChild(element);
    });
  };
}

function kRain(droplets) {
  const rainContainer = document.querySelector(".k-rain");
  if (!rainContainer) return;

  cloud(rainContainer)(droplets);

  const tick = () => {
    droplets.forEach((drop) => {
      drop.position[1] += drop.speed;

      if (drop.position[1] > 100) {
        drop.symbol = droplet();
        drop.position = vector();
        drop.speed = dropSpeed();
        drop.element.dataset.symbol = drop.symbol;
        drop.element.style.left = `${drop.position[0]}%`;
        drop.element.style.top = `${drop.position[1]}%`;
        return;
      }

      // Occasionally swap the symbol.
      if (Math.random() < 0.02) {
        drop.symbol = droplet();
        drop.element.dataset.symbol = drop.symbol;
      }

      drop.element.style.top = `${drop.position[1]}%`;
    });

    requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
}

document.addEventListener("DOMContentLoaded", () => {
  const droplets = Array.from({ length: DROPLET_COUNT }, () => {
    const element = document.createElement("span");
    element.classList.add("droplet");

    // Scatter the initial y positions so the rain is spread out from the start
    // instead of moving down as a single row.
    const position = vector();
    position[1] = getRandomInt(-100, 100);

    return { symbol: droplet(), position, speed: dropSpeed(), element };
  });

  kRain(droplets);
});
