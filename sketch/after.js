// What is drawn on top of the real page, for the pictures. ?scroll= moves the page, ?only=guide leaves the
// little ant's box alone, ?say= puts one of the three ways to explain into it.
window.sketch = function (q) {
  var $ = function (id) { return document.getElementById(id); };
  var say = q.get("say");
  var show = function (next, text, go, no) {
    $("tutorialNext").textContent = next; $("tutorialNext").hidden = true; $("tutorialText").textContent = text; $("tutorialStep").style.visibility = ""; $("tutorialStep").hidden = false; $("tutorialBox").hidden = false;
    $("tutorialDo").hidden = !go; $("tutorialDo").textContent = go || ""; $("tutorialSkip").textContent = no || ""; $("tutorialSkip").style.display = no ? "" : "none";
  };
  var next = "";
  if (say === "A") show(next, "New: the Combat tab. The army, the map and the last fights.", "Show me", "Got it");
  if (say === "B1") show(next, "New: the map. Each region you hold helps the nest. Try it: send half the army to a green region. 0 of 1", "Take me there", "Later");
  if (say === "B2") show(next, "Done. A Foraging ground is yours: all food +1%. Five more regions touch your nest.", "", "Good");
  if (q.get("only") === "guide") {
    var box = $("tutorialBox"); document.body.innerHTML = ""; document.body.appendChild(box);
    document.body.style.cssText = "margin:0;padding:8px;background:var(--panel)"; document.documentElement.style.overflow = "hidden"; box.style.margin = "0";
  }
  var st = document.createElement("style"); st.textContent = "html{scrollbar-width:none}::-webkit-scrollbar{display:none}"; document.head.appendChild(st);
  if (q.get("guide")) {
    ["seasonStrip", "eventStrip", "landStrip"].forEach(function (id) { $(id).style.display = "none"; }); $("tutorialBox").style.minHeight = "0";
    window.scrollTo(0, 0); window.scrollTo(0, $("tutorialBox").getBoundingClientRect().top - q.get("guide"));
  }
  if (q.get("scroll")) window.scrollTo(0, +q.get("scroll"));
};
