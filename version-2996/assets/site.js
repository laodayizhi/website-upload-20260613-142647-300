(function () {
  function closestScope(element) {
    return element.closest('.search-scope') || document;
  }

  function getCards(scope) {
    return Array.prototype.slice.call(scope.querySelectorAll('.movie-card'));
  }

  function applySearch(input) {
    var scope = closestScope(input);
    var value = input.value.trim().toLowerCase();
    var activeChip = scope.querySelector('.filter-chip.is-active');
    var chipValue = activeChip ? activeChip.getAttribute('data-filter') : '';
    var cards = getCards(scope);
    var visible = 0;

    cards.forEach(function (card) {
      var searchText = (card.getAttribute('data-search') || '').toLowerCase();
      var textMatch = !value || searchText.indexOf(value) !== -1;
      var chipMatch = !chipValue || searchText.indexOf(chipValue.toLowerCase()) !== -1;
      var show = textMatch && chipMatch;
      card.style.display = show ? '' : 'none';
      if (show) {
        visible += 1;
      }
    });

    var noResult = scope.querySelector('.no-result');
    if (noResult) {
      noResult.classList.toggle('is-visible', visible === 0);
    }
  }

  function setupSearch() {
    document.querySelectorAll('.movie-search').forEach(function (input) {
      input.addEventListener('input', function () {
        applySearch(input);
      });
    });

    document.querySelectorAll('.filter-chip').forEach(function (button) {
      button.addEventListener('click', function () {
        var scope = closestScope(button);
        scope.querySelectorAll('.filter-chip').forEach(function (item) {
          item.classList.remove('is-active');
        });
        button.classList.add('is-active');
        var input = scope.querySelector('.movie-search');
        if (input) {
          applySearch(input);
        }
      });
    });
  }

  function setupMenu() {
    var toggle = document.querySelector('.menu-toggle');
    var nav = document.querySelector('.primary-nav');
    if (!toggle || !nav) {
      return;
    }
    toggle.addEventListener('click', function () {
      nav.classList.toggle('is-open');
    });
  }

  function setupHero() {
    var hero = document.querySelector('.hero');
    if (!hero) {
      return;
    }
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var index = 0;
    var timer;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function restart() {
      window.clearInterval(timer);
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5600);
    }

    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        show(dotIndex);
        restart();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        restart();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        restart();
      });
    }

    show(0);
    restart();
  }

  function startVideo(video, overlay) {
    var url = video.getAttribute('data-video');
    if (!url) {
      return;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      if (!video.src) {
        video.src = url;
      }
      video.play().catch(function () {});
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      if (!video.hlsPlayer) {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        video.hlsPlayer = hls;
      }
      video.play().catch(function () {
        video.addEventListener('canplay', function () {
          video.play().catch(function () {});
        }, { once: true });
      });
      if (overlay) {
        overlay.classList.add('is-hidden');
      }
    }
  }

  function setupPlayers() {
    document.querySelectorAll('.player-shell').forEach(function (shell) {
      var video = shell.querySelector('video[data-video]');
      var overlay = shell.querySelector('.play-overlay');
      if (!video) {
        return;
      }

      if (overlay) {
        overlay.addEventListener('click', function () {
          startVideo(video, overlay);
        });
      }

      video.addEventListener('click', function () {
        if (video.paused) {
          startVideo(video, overlay);
        }
      });

      video.addEventListener('play', function () {
        if (overlay) {
          overlay.classList.add('is-hidden');
        }
      });
    });
  }

  function setupBackTop() {
    var button = document.querySelector('.back-top');
    if (!button) {
      return;
    }
    window.addEventListener('scroll', function () {
      button.classList.toggle('is-visible', window.scrollY > 360);
    });
    button.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMenu();
    setupHero();
    setupSearch();
    setupPlayers();
    setupBackTop();
  });
})();
