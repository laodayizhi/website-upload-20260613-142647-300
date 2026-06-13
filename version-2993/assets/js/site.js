const state = {
  hlsPromise: null,
  externalHlsPromise: null
};

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupHeroCarousel();
  setupPlayers();
  setupSearchPage();
});

function setupMobileMenu() {
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-mobile-nav]");

  if (!toggle || !nav) {
    return;
  }

  toggle.addEventListener("click", () => {
    nav.classList.toggle("is-open");
  });
}

function setupHeroCarousel() {
  const slides = Array.from(document.querySelectorAll("[data-hero-slide]"));
  const dots = Array.from(document.querySelectorAll("[data-hero-dot]"));

  if (slides.length === 0) {
    return;
  }

  let index = slides.findIndex((slide) => slide.classList.contains("active"));
  index = index >= 0 ? index : 0;

  const show = (nextIndex) => {
    index = (nextIndex + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("active", slideIndex === index);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("active", dotIndex === index);
    });
  };

  dots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => show(dotIndex));
  });

  window.setInterval(() => show(index + 1), 5200);
}

function setupPlayers() {
  document.querySelectorAll("[data-player]").forEach((player) => {
    const video = player.querySelector("[data-video-player]");
    const startButton = player.querySelector("[data-player-start]");
    const message = player.querySelector("[data-player-message]");

    if (!video) {
      return;
    }

    const source = video.getAttribute("data-src");

    if (!source) {
      return;
    }

    const showMessage = () => {
      if (message) {
        message.textContent = "视频加载未成功，请稍后重试";
        message.classList.add("is-visible");
      }
    };

    const prepare = async () => {
      if (video.dataset.ready === "true") {
        return true;
      }

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = source;
        video.dataset.ready = "true";
        return true;
      }

      const Hls = await getHlsConstructor();

      if (Hls && Hls.isSupported()) {
        const hls = new Hls({
          maxBufferLength: 30,
          enableWorker: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
        player.hlsInstance = hls;
        video.dataset.ready = "true";
        return true;
      }

      video.src = source;
      video.dataset.ready = "true";
      return true;
    };

    const start = async () => {
      if (startButton) {
        startButton.classList.add("is-hidden");
      }

      try {
        await prepare();
        await video.play();
      } catch (error) {
        if (startButton) {
          startButton.classList.remove("is-hidden");
        }
        showMessage();
      }
    };

    if (startButton) {
      startButton.addEventListener("click", start);
    }

    video.addEventListener("click", () => {
      if (video.paused) {
        start();
      }
    });
  });
}

async function getHlsConstructor() {
  if (window.Hls) {
    return window.Hls;
  }

  if (!state.hlsPromise) {
    state.hlsPromise = import("./hls-vendor.js")
      .then((module) => module.H)
      .catch(() => null);
  }

  const packagedHls = await state.hlsPromise;

  if (packagedHls) {
    return packagedHls;
  }

  return loadExternalHls();
}

function loadExternalHls() {
  if (window.Hls) {
    return Promise.resolve(window.Hls);
  }

  if (state.externalHlsPromise) {
    return state.externalHlsPromise;
  }

  state.externalHlsPromise = new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js";
    script.async = true;
    script.onload = () => resolve(window.Hls || null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });

  return state.externalHlsPromise;
}

function setupSearchPage() {
  const input = document.querySelector("[data-search-input]");
  const region = document.querySelector("[data-region-filter]");
  const type = document.querySelector("[data-type-filter]");
  const year = document.querySelector("[data-year-filter]");
  const results = document.querySelector("[data-search-results]");
  const label = document.querySelector("[data-search-label]");

  if (!input || !results || !Array.isArray(window.SEARCH_MOVIES)) {
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get("q") || "";
  input.value = initialQuery;

  const render = () => {
    const query = normalize(input.value);
    const regionValue = region ? region.value : "";
    const typeValue = type ? type.value : "";
    const yearValue = year ? year.value : "";

    const matched = window.SEARCH_MOVIES.filter((movie) => {
      const text = normalize(`${movie.title} ${movie.region} ${movie.type} ${movie.year} ${movie.genre} ${movie.tags} ${movie.oneLine}`);
      const queryMatch = !query || text.includes(query);
      const regionMatch = !regionValue || movie.region === regionValue;
      const typeMatch = !typeValue || movie.type === typeValue;
      const yearMatch = !yearValue || String(movie.year) === yearValue;
      return queryMatch && regionMatch && typeMatch && yearMatch;
    }).slice(0, 96);

    results.innerHTML = matched.map((movie) => movieCardHtml(movie)).join("");

    if (label) {
      label.textContent = matched.length ? "匹配结果" : "暂无匹配内容";
    }
  };

  [input, region, type, year].forEach((node) => {
    if (node) {
      node.addEventListener("input", render);
      node.addEventListener("change", render);
    }
  });

  render();
}

function normalize(value) {
  return String(value || "").trim().toLowerCase();
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = String(value || "");
  return div.innerHTML;
}

function movieCardHtml(movie) {
  const tags = String(movie.tags || "")
    .split("|")
    .filter(Boolean)
    .slice(0, 4)
    .map((tag) => `<span>${escapeHtml(tag)}</span>`)
    .join("");

  return `
    <article class="movie-card">
      <a class="movie-cover" href="${movie.url}" aria-label="观看 ${escapeHtml(movie.title)}">
        <img src="${movie.cover}" alt="${escapeHtml(movie.title)}" loading="lazy">
        <span class="cover-gradient"></span>
        <span class="play-badge">立即观看</span>
      </a>
      <div class="movie-card-body">
        <div class="movie-meta">
          <span>${escapeHtml(movie.genre)}</span>
          <span>${escapeHtml(movie.year)}</span>
        </div>
        <h3><a href="${movie.url}">${escapeHtml(movie.title)}</a></h3>
        <p>${escapeHtml(movie.oneLine)}</p>
        <div class="tag-row">${tags}</div>
      </div>
    </article>
  `;
}
