/* Turns the scripted page on, and back to the plain links if any script fails. */
(function (root) {
  root.classList.add("js");
  function plain() { if (!window.giftReady) root.classList.remove("js"); }
  window.addEventListener("error", plain, true);
  setTimeout(plain, 4000);
})(document.documentElement);
