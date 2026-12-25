(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;
  var all = window.GIFT_COPY;
  var key = new URLSearchParams(location.search).get("gift");
  var copy = Object.prototype.hasOwnProperty.call(all, key) ? all[key] : null;
  var envelope = $("envelope"), letter = $("letter"), ribbon = $("ribbon"), gift = $("gift"), snow = $("snow");
  var state = "sealed", run = 0;

  function calm() { return matchMedia("(prefers-reduced-motion: reduce)").matches || !envelope.animate; }
  function show(el, on) { el.hidden = !on; }
  function move(el, frames, ms, delay, ease) {
    return el.animate(frames, { duration: ms, delay: delay || 0, easing: ease || "ease", fill: "both" });
  }
  function clear() {
    [envelope, letter, ribbon, gift].forEach(function (el) {
      el.getAnimations && el.getAnimations({ subtree: true }).forEach(function (a) { a.cancel(); });
    });
  }
  function later(ms, fn) { var mine = run; setTimeout(function () { if (mine === run) fn(); }, ms); }

  if (!copy) {
    show($("neutral"), true);
    window.giftReady = true;
    return;
  }

  root.lang = copy.lang;
  document.title = copy.title;
  document.querySelectorAll("[data-copy]").forEach(function (el) { el.textContent = copy[el.dataset.copy]; });
  copy.body.forEach(function (text) {
    var p = document.createElement("p");
    p.textContent = text;
    $("body").appendChild(p);
  });

  /* The little drawing: loaded early so it is ready when the ribbon opens. */
  var scene = $("scene");
  new Image().src = copy.scene;
  scene.style.backgroundImage = "url(" + copy.scene + ")";
  scene.setAttribute("aria-label", copy.alt);

  function voucher() {
    var url = window.voucherFrom(location.hash);
    show($("voucher"), !!url);
    show($("separate"), !url);
    if (url) $("voucher").href = url; else $("voucher").removeAttribute("href");
  }

  function seal(focus) {
    run++; state = "sealed"; clear();
    root.className = "js sealed";
    envelope.removeAttribute("style");
    show(envelope, true); show(letter, false); show(ribbon, true); show(gift, false);
    show(snow, !calm());
    scrollTo(0, 0);
    if (focus) envelope.focus({ preventScroll: true });
  }

  function opened() {
    clear();
    root.className = "js open";
    envelope.removeAttribute("style");
    show(envelope, false);
    state = "open";
  }

  function open() {
    if (state !== "sealed") return;
    state = "opening"; run++;
    show(snow, false);
    var paper = $("paper"), from = $("art").getBoundingClientRect(), box = envelope.getBoundingClientRect();
    show(letter, true);
    if (calm()) { opened(); scrollTo(0, 0); $("greeting").focus({ preventScroll: true }); return; }

    /* The envelope keeps its place on screen while the letter takes over the page. */
    envelope.style.cssText = "position:absolute;margin:0;left:" + box.left + "px;top:" + (box.top + scrollY) + "px;width:" + box.width + "px";
    root.className = "js opening";
    scrollTo(0, 0);
    var to = paper.getBoundingClientRect();
    var scale = (from.width - 28) / to.width;
    var top = from.top + 16;
    var seen = Math.min(1, (from.height - 28) / (to.height * scale));
    var start = "translate(" + (from.left + 14 - to.left) + "px," + (top - to.top) + "px) scale(" + scale + ")";
    var cut = "inset(0px 0px " + (100 - seen * 100) + "% 0px)";

    move($("seal"), [{ transform: "none", opacity: 1 }, { transform: "translateY(-34px) scale(1.14) rotate(-9deg)", opacity: 1, offset: 0.6 }, { transform: "translateY(-52px) scale(1.1) rotate(-12deg)", opacity: 0 }], 340);
    move($("sprig"), [{ opacity: 1 }, { opacity: 0 }], 200);
    move($("flap"), [{ transform: "perspective(900px) rotateX(0deg)" }, { transform: "perspective(900px) rotateX(180deg)" }], 320, 170, "ease-in-out");
    later(330, function () { root.classList.add("flap-back"); });
    move(paper, [{ transform: start, clipPath: cut }, { transform: "none", clipPath: "inset(-60px -60px -60px -60px)" }], 480, 400, "cubic-bezier(.25,.8,.3,1)").finished.catch(function () {});
    move($("tap"), [{ opacity: 1 }, { opacity: 0 }], 150);
    ["art-back", "art-front", "flap-wrap"].forEach(function (id) {
      move($(id), [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(90px)" }], 280, 590, "ease-in");
    });
    move(ribbon, [{ opacity: 0, transform: "translateY(-18px)" }, { opacity: 1, transform: "none" }], 220, 700, "ease-out");
    later(930, function () { opened(); $("greeting").focus({ preventScroll: true }); });
  }

  function unwrap() {
    if (state !== "open") return;
    state = "unwrapping"; run++;
    function reveal(smooth) {
      clear();
      show(ribbon, false); show(gift, true);
      state = "gift";
      var tall = gift.getBoundingClientRect().height > innerHeight - 24;
      gift.scrollIntoView({ block: tall ? "start" : "end", behavior: smooth ? "smooth" : "auto" });
      $("gift-title").focus({ preventScroll: true });
      if (smooth) move(gift, [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }], 420, 0, "cubic-bezier(.2,.8,.3,1)");
    }
    if (calm()) { reveal(false); return; }
    move($("bow"), [{ transform: "none", opacity: 1 }, { transform: "scale(1.25,.45)", opacity: 0 }], 240, 0, "ease-in");
    move($("ribbon-label"), [{ opacity: 1 }, { opacity: 0 }], 160);
    move($("end-left"), [{ transform: "none", opacity: 1 }, { transform: "translate(-62%,10px) rotate(-4deg)", opacity: 0 }], 380, 130, "ease-in");
    move($("end-right"), [{ transform: "none", opacity: 1 }, { transform: "translate(62%,10px) rotate(4deg)", opacity: 0 }], 380, 130, "ease-in");
    later(500, function () { reveal(true); });
  }

  envelope.addEventListener("click", open);
  ribbon.addEventListener("click", unwrap);
  $("replay").addEventListener("click", function () { seal(true); });
  addEventListener("hashchange", voucher);
  voucher();
  seal(false);
  window.giftReady = true;
})();
