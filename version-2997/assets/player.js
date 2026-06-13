(function () {
  function ready(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback);
    } else {
      callback();
    }
  }

  ready(function () {
    var videos = Array.prototype.slice.call(document.querySelectorAll('[data-stream]'));

    videos.forEach(function (video) {
      var src = video.getAttribute('data-stream');
      var shell = video.closest('.player-shell');
      var button = shell ? shell.querySelector('[data-play-trigger]') : null;
      var attached = false;
      var hlsInstance = null;

      function attachStream() {
        if (attached || !src) {
          return;
        }

        attached = true;

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = src;
          return;
        }

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true,
            backBufferLength: 90
          });
          hlsInstance.loadSource(src);
          hlsInstance.attachMedia(video);
          return;
        }

        video.src = src;
      }

      function startVideo() {
        attachStream();
        if (shell) {
          shell.classList.add('is-started');
        }
        var playback = video.play();
        if (playback && typeof playback.catch === 'function') {
          playback.catch(function () {});
        }
      }

      if (button) {
        button.addEventListener('click', startVideo);
      }

      video.addEventListener('click', function () {
        if (!attached) {
          startVideo();
        }
      });

      video.addEventListener('play', function () {
        if (shell) {
          shell.classList.add('is-started');
        }
      });

      window.addEventListener('beforeunload', function () {
        if (hlsInstance) {
          hlsInstance.destroy();
        }
      });
    });
  });
})();
