/*  Visit my other projects on github  */
/* https://github.com/josipdrazin/html-slideshow-builder */
/* https://github.com/josipdrazin/npp-edge-dock */
/* https://github.com/josipdrazin/jn-npp-ui */
/* https://github.com/josipdrazin/npui-json-inspector */
/* https://github.com/josipdrazin/npui-outliner-ext */

(function() {
  if (window.__NPUI_DEVTOOLS_BOUND__) return;
  window.__NPUI_DEVTOOLS_BOUND__ = true;

  var style = document.createElement("style");
  style.textContent = ".npui-jump-flash { background-color: #fde047 !important; transition: background-color 1.2s ease-out; }";
  document.head.appendChild(style);

  function tryParseJson(str) {
    if (!str) return null;
    var t = str.trim();
    if (!t || (t[0] !== "{" && t[0] !== "[")) return null;
    try {
      JSON.parse(t);
      return t;
    } catch (e) {
      return null;
    }
  }

  function extractPagePayload() {
    var url = location.href;

    // 1. Raw JSON response or single-<pre> JSON document
    var pres = document.querySelectorAll("pre");
    if (document.contentType === "application/json" || /\.json(?:$|\?)/i.test(url) || pres.length === 1) {
      var rawCandidate = pres.length === 1 ? pres[0].textContent : document.body.innerText;
      var validJson = tryParseJson(rawCandidate);
      if (validJson) {
        return { kind: "json", url: url, source: "Raw JSON", raw: validJson };
      }
    }

    // 2. GitHub / GitLab DOM code lines
    var ghReact = document.querySelectorAll(".react-code-lines .react-file-line");
    if (ghReact.length > 0) {
      return {
        kind: "code", url: url, mode: "dom",
        elements: Array.prototype.slice.call(ghReact),
        lines: Array.prototype.map.call(ghReact, function(el) { return el.textContent || ""; })
      };
    }

    var ghClassic = document.querySelectorAll("td.blob-code-inner");
    if (ghClassic.length > 0) {
      return {
        kind: "code", url: url, mode: "dom",
        elements: Array.prototype.slice.call(ghClassic),
        lines: Array.prototype.map.call(ghClassic, function(el) { return el.textContent || ""; })
      };
    }

    // 3. Active or first <textarea>
    var ta = (document.activeElement && document.activeElement.tagName === "TEXTAREA")
      ? document.activeElement
      : document.querySelector("textarea");
    if (ta && ta.value) {
      var taJson = tryParseJson(ta.value);
      if (taJson) return { kind: "json", url: url, source: "Textarea JSON", raw: taJson };
      return { kind: "code", url: url, mode: "textarea", element: ta, lines: ta.value.replace(/\r\n/g, "\n").split("\n") };
    }

    // 4. Largest <pre> code block
    var bestPre = null, maxLen = 0;
    for (var i = 0; i < pres.length; i++) {
      var len = (pres[i].textContent || "").length;
      if (len > maxLen) { maxLen = len; bestPre = pres[i]; }
    }
    if (bestPre && maxLen > 0) {
      return { kind: "code", url: url, mode: "pre", element: bestPre, lines: bestPre.textContent.replace(/\r\n/g, "\n").split("\n") };
    }

    // 5. Embedded <script type="application/json"> (only if nothing else matched)
    var scripts = document.querySelectorAll('script[type="application/json"]');
    var foundMap = {}, count = 0;
    for (var s = 0; s < scripts.length; s++) {
      var valid = tryParseJson(scripts[s].textContent);
      if (valid) {
        var label = scripts[s].getAttribute("data-target") || scripts[s].id || ("script_" + s);
        if (foundMap[label] !== undefined) label += "_" + s;
        foundMap[label] = JSON.parse(valid);
        count++;
      }
    }
    if (count > 0) {
      return {
        kind: "json", url: url,
        source: count === 1 ? Object.keys(foundMap)[0] : (count + " Embedded JSON Blocks"),
        raw: JSON.stringify(count === 1 ? foundMap[Object.keys(foundMap)[0]] : foundMap)
      };
    }

    return { kind: "code", url: url, mode: "none", lines: [] };
  }

  function jumpToLine(lineIdx) {
    var lineNum = lineIdx + 1;
    var ghCell = document.querySelector('[data-line-number="' + lineNum + '"]') || document.getElementById("LC" + lineNum);
    if (ghCell) {
      ghCell.scrollIntoView({ behavior: "smooth", block: "center" });
      var row = ghCell.closest(".react-code-line-container") || ghCell.parentElement || ghCell;
      row.classList.remove("npui-jump-flash");
      void row.offsetWidth;
      row.classList.add("npui-jump-flash");
      setTimeout(function() { row.classList.remove("npui-jump-flash"); }, 1500);
      return;
    }

    var extracted = extractPagePayload();
    if (extracted.mode === "dom" && extracted.elements && extracted.elements[lineIdx]) {
      var el = extracted.elements[lineIdx];
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("npui-jump-flash");
      setTimeout(function() { el.classList.remove("npui-jump-flash"); }, 1500);
    } else if (extracted.mode === "textarea" && extracted.element) {
      var ta = extracted.element, lines = extracted.lines, start = 0;
      for (var i = 0; i < lineIdx && i < lines.length; i++) start += lines[i].length + 1;
      ta.focus();
      ta.setSelectionRange(start, start + (lines[lineIdx] ? lines[lineIdx].length : 0));
    }
  }

  chrome.runtime.onMessage.addListener(function(msg, sender, sendResponse) {
    if (msg.action === "GET_PAGE_DATA") {
      var res = extractPagePayload();
      delete res.elements;
      delete res.element;
      sendResponse(res);
      return true;
    }
    if (msg.action === "JUMP_LINE") {
      jumpToLine(msg.line);
      sendResponse({ ok: true });
      return true;
    }
  });
})();
