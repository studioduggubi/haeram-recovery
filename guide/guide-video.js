"use strict";

const player = document.querySelector("[data-guide-player]");
if (player) {
  const { videoId, videoTitle, format } = player.dataset;
  const play = player.querySelector("button");

  if (/^[A-Za-z0-9_-]{11}$/.test(videoId) && /^https?:$/.test(location.protocol)) {
    play.hidden = false;
    play.addEventListener("click", () => {
      const frame = document.createElement("iframe");
      frame.src = "https://www.youtube-nocookie.com/embed/" + videoId + "?autoplay=1&playsinline=1";
      frame.title = videoTitle;
      frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      frame.allowFullscreen = true;
      player.dataset.format = format;
      player.replaceChildren(frame);
      frame.focus();
    }, { once: true });
  }
}
