// Home page: switch between the picture and the video
const videoLayer = document.getElementById("profile-video");

function showPicture() {
  videoLayer.style.opacity = "0";
  setTimeout(showVideo, 5000);
}

function showVideo() {
  videoLayer.currentTime = 0;
  videoLayer.play().catch(function () {}); // Prevents any mobile autoplay error
  videoLayer.style.opacity = "1";
  setTimeout(showPicture, 7200);
}

setTimeout(showVideo, 5000);
