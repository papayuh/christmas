/* Returns a clean Groupon link, or "" for anything else. Used by the gift page and by the local link builder. */
window.groupon = function (raw) {
  raw = String(raw || "").trim();
  if (!/^https:\/\/[^\s\\]+$/i.test(raw)) return "";
  var authority = raw.slice(8).split(/[\/?#]/)[0];
  if (!/^[a-z0-9.-]+$/i.test(authority)) return "";
  try {
    var url = new URL(raw), host = url.hostname;
    var ours = host === "groupon.com" || host.slice(-12) === ".groupon.com";
    return url.protocol === "https:" && ours && !url.username && !url.password && !url.port ? url.href : "";
  } catch (e) { return ""; }
};
/* Reads #voucher=<encoded link>. */
window.voucherFrom = function (hash) {
  var m = /^#(?:.*&)?voucher=([^&]*)/.exec(hash || "");
  try { return m ? window.groupon(decodeURIComponent(m[1])) : ""; } catch (e) { return ""; }
};
