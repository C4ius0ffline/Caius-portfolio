// Home page: switch between the picture and the video
const videoLayer = document.getElementById("profile-video");

if (videoLayer) {
  function showPicture() {
    videoLayer.style.opacity = "0";
    setTimeout(showVideo, 5000);
  }

  function showVideo() {
    videoLayer.style.opacity = "1";

    try {
      if (videoLayer.readyState > 0) {
        videoLayer.currentTime = 0;
      }
    } catch (err) {}

    const p = videoLayer.play();
    if (p && p.catch) p.catch(function () {});

    setTimeout(showPicture, 7200);
  }

  setTimeout(showVideo, 5000);
}