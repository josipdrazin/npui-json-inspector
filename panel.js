/*  Visit my other projects on github  */
/* https://github.com/josipdrazin/html-slideshow-builder */
/* https://github.com/josipdrazin/npp-edge-dock */
/* https://github.com/josipdrazin/jn-npp-ui */
/* https://github.com/josipdrazin/npui-json-inspector */
/* https://github.com/josipdrazin/npui-outliner-ext */

(function() {
  var COMMENT_REGEX = /(?:\/\/|<#|#|\/\*|--)\s*(TODO|FIXME|NOTE|HACK|BUG|OPTIMIZE|REVIEW|BOOKMARK|SECTION):\s*((?:[^\r\n*#]|\*(?!\/)|#(?!>))*)/i;

  var panel = new NPUI.DockPanel({
    dockable: { name: "NPUI JSON Inspector" },
    donateUrl: "https://revolut.me/josipdrazin"
  });
  var mode = "code"; // "code" | "json"
  var selectedJsonNode = null;
  var customPinsByUrl = {};
  var currentUrl = "";
  var lastTotalLines = 0;

  panel.Layout(
    "toolbar( searchBox@NPUI.TextBox, btnMode@NPUI.IconButton, btnCopy@NPUI.IconButton, btnPaste@NPUI.IconButton, btnRefresh@NPUI.IconButton )@NPUI.HBox / " +
    "statusLabel@NPUI.Label / " +
    "jsonTree@NPUI.TreeView / " +
    "mainGrid@NPUI.GridView",
    {
      searchBox: {
        placeholder: "Filter symbols or JSON...",
        onkeyup: function() {
          var q = panel.searchBox.getValue();
          if (mode === "json") panel.jsonTree.filter(q);
          else panel.mainGrid._applyFilter();
        }
      },
      btnMode: {
        icon: "icons/swap-24x24.png",
        title: "Switch Mode (Code Outline / JSON Inspector)",
        onclick: function() {
          var next = (mode === "code") ? "json" : "code";
          setMode(next);
          if (next === "json") {
            if (selectedJsonNode) {
              if (selectedJsonNode.isArray) renderArrayInGrid(selectedJsonNode.value);
              else if (selectedJsonNode.isObject) renderObjectInGrid(selectedJsonNode.value);
            } else {
              panel.mainGrid.setData([], ["Key", "Value"]);
            }
          } else {
            panel.mainGrid.setData([], ["Line", "Description", "Tag"]);
            chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
              if (tabs && tabs[0]) scanViaContent(tabs[0].id);
            });
          }
        }
      },
      btnCopy: {
        icon: "icons/copy-24x24.png",
        title: "Copy Selected JSONPath",
        onclick: function() {
          if (selectedJsonNode && navigator.clipboard) {
            navigator.clipboard.writeText(selectedJsonNode.path);
            setStatus("Copied: " + selectedJsonNode.path);
          }
        }
      },
      btnPaste: {
        icon: "icons/paste-24x24.png",
        title: "Paste Custom JSON",
        onclick: function() {
          pasteWrap.style.display = (pasteWrap.style.display === "none") ? "block" : "none";
        }
      },
      btnRefresh: {
        icon: "icons/refresh-24x24.png",
        title: "Rescan Page",
        onclick: function() { scanActiveTab(); }
      },
      statusLabel: {
        text: "Ready",
        className: "json-status-bar"
      },
      jsonTree: {
        height: "240px",
        expandDepth: 2,
        onSelect: function(node) {
          selectedJsonNode = node;
          setStatus(node.path + (node.isArray ? " (" + node.value.length + " items)" : ""));
          if (node.isArray) renderArrayInGrid(node.value);
          else if (node.isObject && node.value) renderObjectInGrid(node.value);
        }
      },
      mainGrid: {
        showFilter: false,
        multiSelect: false,
        onSelect: function(sel) {
          if (mode === "code" && sel && sel[0] && typeof sel[0].line === "number") {
            sendJump(sel[0].line);
          }
        }
      }
    }
  );

  // Draggable vertical resizer between TreeView and GridView
  var vResizer = NPUI.makeVerticalResizer(panel, panel.jsonTree, panel.mainGrid, 60);
  panel.mainGrid._node.parentNode.insertBefore(vResizer._node, panel.mainGrid._node);

  // Quick Paste Drawer for JSON
  var pasteWrap = document.createElement("div");
  pasteWrap.style.display = "none";
  var pasteArea = document.createElement("textarea");
  pasteArea.style.cssText = "width:100%;height:80px;box-sizing:border-box;font-family:monospace;font-size:11px;";
  pasteArea.placeholder = "Paste raw JSON here...";
  var parseBtn = document.createElement("button");
  parseBtn.textContent = "Inspect JSON";
  parseBtn.onclick = function() {
    setMode("json");
    loadJsonText(pasteArea.value, "Pasted JSON");
    pasteWrap.style.display = "none";
  };
  pasteWrap.appendChild(pasteArea);
  pasteWrap.appendChild(parseBtn);
  panel.statusLabel._node.parentNode.insertBefore(pasteWrap, panel.statusLabel._node);

  function setStatus(msg) {
    panel.statusLabel._node.textContent = msg;
    panel.statusLabel._node.title = msg;
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === "json") {
      panel.jsonTree.show();
      vResizer.show();
      if (!panel.jsonTree._node.style.height || panel.jsonTree._node.style.height.indexOf("px") === -1) {
        panel.jsonTree._node.style.height = "45vh";
      }
      panel.jsonTree._node.style.flex = "0 0 auto";
      panel.mainGrid._wrap._node.style.height = "";
      panel.mainGrid._filterBox = null;
      panel.btnCopy.show();
    } else {
      panel.jsonTree.hide();
      vResizer.hide();
      panel.mainGrid._wrap._node.style.height = "";
      panel.mainGrid._filterBox = panel.searchBox;
      panel.btnCopy.hide();
    }
  }

  function renderObjectInGrid(obj) {
    var rows = Object.keys(obj).map(function(k) {
      var v = obj[k];
      return { Key: k, Value: (v !== null && typeof v === "object") ? JSON.stringify(v) : String(v) };
    });
    panel.mainGrid.setData(rows, ["Key", "Value"]);
  }

  function renderArrayInGrid(arr) {
    if (!arr || arr.length === 0) {
      panel.mainGrid.setData([{ Info: "Empty array" }], ["Info"]);
      return;
    }
    if (typeof arr[0] !== "object" || arr[0] === null) {
      panel.mainGrid.setData(arr.map(function(v, i) { return { Index: i, Value: String(v) }; }), ["Index", "Value"]);
      return;
    }
    var colSet = {};
    for (var i = 0; i < Math.min(arr.length, 50); i++) {
      if (arr[i] && typeof arr[i] === "object") {
        Object.keys(arr[i]).forEach(function(k) { colSet[k] = true; });
      }
    }
    var cols = Object.keys(colSet);
    var rows = arr.map(function(item) {
      var r = {};
      cols.forEach(function(k) {
        var v = (item && item[k] !== undefined) ? item[k] : "";
        r[k] = (v !== null && typeof v === "object") ? JSON.stringify(v) : v;
      });
      return r;
    });
    panel.mainGrid.setData(rows, cols);
  }

  function loadJsonText(raw, label) {
    try {
      var parsed = JSON.parse(raw);
      selectedJsonNode = { key: "root", value: parsed, path: "$", isArray: Array.isArray(parsed) };
      panel.jsonTree.setData(parsed, "root");
      if (Array.isArray(parsed)) renderArrayInGrid(parsed);
      else if (parsed && typeof parsed === "object") renderObjectInGrid(parsed);
      setStatus("JSON: " + label);
    } catch (e) {
      setStatus("JSON Error: " + e.message);
    }
  }

  function parseCodeLines(url, lines) {
    lastTotalLines = lines.length;
    var ext = (url.split("?")[0].split("#")[0].split(".").pop() || "").toLowerCase();
    var fakeView = { file: 0, files: ["file." + ext], lines: { count: lines.length, get: function(i) { return { text: lines[i] || "" }; } } };
    var declRegex = (typeof NPLangs !== "undefined") ? NPLangs.getDeclRegex(fakeView) : null;
    var items = [];

    for (var i = 0; i < lines.length; i++) {
      var m = COMMENT_REGEX.exec(lines[i]);
      if (m) {
        items.push({ line: i, displayLine: String(i + 1), desc: (m[2] || "").trim(), tag: m[1].toUpperCase() });
      } else if (declRegex && typeof NPLangs !== "undefined") {
        var d = NPLangs.matchDeclaration(lines[i], declRegex);
        if (d && d.kind) items.push({ line: i, displayLine: String(i + 1), desc: d.name, tag: d.kind });
      }
    }

    var cols = [
      { label: "Line", key: "displayLine", sortKey: "line" },
      { label: "Description", key: "desc" },
      { label: "Tag", key: "tag" }
    ];
    panel.mainGrid.setData(items.length ? items : [{ displayLine: "-", desc: "No symbols found.", tag: "-" }], cols);
    setStatus("Code Outline (" + items.length + " items)");
  }

  function scanActiveTab() {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (!tabs || !tabs[0]) return;
      var tab = tabs[0];
      currentUrl = (tab.url || "").split("#")[0];

      // Direct raw fetch for GitHub blob URLs (both .json and code files)
      var ghMatch = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)\/blob\/(.+)$/.exec(currentUrl);
      if (ghMatch) {
        var rawUrl = "https://raw.githubusercontent.com/" + ghMatch[1] + "/" + ghMatch[2] + "/" + ghMatch[3];
        fetch(rawUrl).then(function(r) { return r.ok ? r.text() : null; }).then(function(txt) {
          if (!txt) return scanViaContent(tab.id);
          if (/\.json$/i.test(currentUrl)) {
            setMode("json");
            loadJsonText(txt, "GitHub Raw JSON");
          } else {
            setMode("code");
            parseCodeLines(currentUrl, txt.replace(/\r\n/g, "\n").split("\n"));
          }
        }).catch(function() { scanViaContent(tab.id); });
        return;
      }
      // Direct fetch for any .json URL (bypasses Firefox's built-in JSON viewer sandbox)
      if (/\.json(?:$|\?)/i.test(currentUrl)) {
        fetch(currentUrl)
          .then(function(r) { return r.ok ? r.text() : null; })
          .then(function(txt) {
            if (txt) {
              setMode("json");
              loadJsonText(txt, "JSON File");
            } else {
              scanViaContent(tab.id);
            }
          })
          .catch(function() { scanViaContent(tab.id); });
        return;
      }

      scanViaContent(tab.id);
    });
  }

  function scanViaContent(tabId) {
    chrome.tabs.sendMessage(tabId, { action: "GET_PAGE_DATA" }, function(resp) {
      if (chrome.runtime.lastError || !resp) {
        setStatus("Reload page to scan.");
        return;
      }
      if (resp.kind === "json") {
        setMode("json");
        loadJsonText(resp.raw, resp.source);
      } else {
        setMode("code");
        parseCodeLines(resp.url || currentUrl, resp.lines || []);
      }
    });
  }

  function sendJump(lineIdx) {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs && tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: "JUMP_LINE", line: lineIdx, totalLines: lastTotalLines });
    });
  }

  chrome.tabs.onActivated.addListener(scanActiveTab);
  chrome.tabs.onUpdated.addListener(function(tabId, info) {
    if (info.url || info.status === "complete") setTimeout(scanActiveTab, 300);
  });

  setMode("code");
  scanActiveTab();
})();
/*  Visit my other projects on github  */
/* https://github.com/josipdrazin/html-slideshow-builder */
/* https://github.com/josipdrazin/npp-edge-dock */
/* https://github.com/josipdrazin/jn-npp-ui */
/* https://github.com/josipdrazin/npui-json-inspector */
/* https://github.com/josipdrazin/npui-outliner-ext */

(function() {
  var COMMENT_REGEX = /(?:\/\/|<#|#|\/\*|--)\s*(TODO|FIXME|NOTE|HACK|BUG|OPTIMIZE|REVIEW|BOOKMARK|SECTION):\s*((?:[^\r\n*#]|\*(?!\/)|#(?!>))*)/i;

  var panel = new NPUI.DockPanel({
    dockable: { name: "NPUI JSON Inspector" },
    donateUrl: "https://revolut.me/josipdrazin"
  });
  var mode = "code"; // "code" | "json"
  var selectedJsonNode = null;
  var customPinsByUrl = {};
  var currentUrl = "";
  var lastTotalLines = 0;

  panel.Layout(
    "toolbar( searchBox@NPUI.TextBox, btnMode@NPUI.IconButton, btnCopy@NPUI.IconButton, btnPaste@NPUI.IconButton, btnRefresh@NPUI.IconButton )@NPUI.HBox / " +
    "statusLabel@NPUI.Label / " +
    "jsonTree@NPUI.TreeView / " +
    "mainGrid@NPUI.GridView",
    {
      searchBox: {
        placeholder: "Filter symbols or JSON...",
        onkeyup: function() {
          var q = panel.searchBox.getValue();
          if (mode === "json") panel.jsonTree.filter(q);
          else panel.mainGrid._applyFilter();
        }
      },
      btnMode: {
        icon: "icons/swap-24x24.png",
        title: "Switch Mode (Code Outline / JSON Inspector)",
        onclick: function() {
          var next = (mode === "code") ? "json" : "code";
          setMode(next);
          if (next === "json") {
            if (selectedJsonNode) {
              if (selectedJsonNode.isArray) renderArrayInGrid(selectedJsonNode.value);
              else if (selectedJsonNode.isObject) renderObjectInGrid(selectedJsonNode.value);
            } else {
              panel.mainGrid.setData([], ["Key", "Value"]);
            }
          } else {
            panel.mainGrid.setData([], ["Line", "Description", "Tag"]);
            chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
              if (tabs && tabs[0]) scanViaContent(tabs[0].id);
            });
          }
        }
      },
      btnCopy: {
        icon: "icons/copy-24x24.png",
        title: "Copy Selected JSONPath",
        onclick: function() {
          if (selectedJsonNode && navigator.clipboard) {
            navigator.clipboard.writeText(selectedJsonNode.path);
            setStatus("Copied: " + selectedJsonNode.path);
          }
        }
      },
      btnPaste: {
        icon: "icons/paste-24x24.png",
        title: "Paste Custom JSON",
        onclick: function() {
          pasteWrap.style.display = (pasteWrap.style.display === "none") ? "block" : "none";
        }
      },
      btnRefresh: {
        icon: "icons/refresh-24x24.png",
        title: "Rescan Page",
        onclick: function() { scanActiveTab(); }
      },
      statusLabel: {
        text: "Ready",
        className: "json-status-bar"
      },
      jsonTree: {
        height: "240px",
        expandDepth: 2,
        onSelect: function(node) {
          selectedJsonNode = node;
          setStatus(node.path + (node.isArray ? " (" + node.value.length + " items)" : ""));
          if (node.isArray) renderArrayInGrid(node.value);
          else if (node.isObject && node.value) renderObjectInGrid(node.value);
        }
      },
      mainGrid: {
        showFilter: false,
        multiSelect: false,
        onSelect: function(sel) {
          if (mode === "code" && sel && sel[0] && typeof sel[0].line === "number") {
            sendJump(sel[0].line);
          }
        }
      }
    }
  );

  // Draggable vertical resizer between TreeView and GridView
  var vResizer = NPUI.makeVerticalResizer(panel, panel.jsonTree, panel.mainGrid, 60);
  panel.mainGrid._node.parentNode.insertBefore(vResizer._node, panel.mainGrid._node);

  // Quick Paste Drawer for JSON
  var pasteWrap = document.createElement("div");
  pasteWrap.style.display = "none";
  var pasteArea = document.createElement("textarea");
  pasteArea.style.cssText = "width:100%;height:80px;box-sizing:border-box;font-family:monospace;font-size:11px;";
  pasteArea.placeholder = "Paste raw JSON here...";
  var parseBtn = document.createElement("button");
  parseBtn.textContent = "Inspect JSON";
  parseBtn.onclick = function() {
    setMode("json");
    loadJsonText(pasteArea.value, "Pasted JSON");
    pasteWrap.style.display = "none";
  };
  pasteWrap.appendChild(pasteArea);
  pasteWrap.appendChild(parseBtn);
  panel.statusLabel._node.parentNode.insertBefore(pasteWrap, panel.statusLabel._node);

  function setStatus(msg) {
    panel.statusLabel._node.textContent = msg;
    panel.statusLabel._node.title = msg;
  }

  function setMode(nextMode) {
    mode = nextMode;
    if (mode === "json") {
      panel.jsonTree.show();
      vResizer.show();
      if (!panel.jsonTree._node.style.height || panel.jsonTree._node.style.height.indexOf("px") === -1) {
        panel.jsonTree._node.style.height = "45vh";
      }
      panel.jsonTree._node.style.flex = "0 0 auto";
      panel.mainGrid._wrap._node.style.height = "";
      panel.mainGrid._filterBox = null;
      panel.btnCopy.show();
    } else {
      panel.jsonTree.hide();
      vResizer.hide();
      panel.mainGrid._wrap._node.style.height = "";
      panel.mainGrid._filterBox = panel.searchBox;
      panel.btnCopy.hide();
    }
  }

  function renderObjectInGrid(obj) {
    var rows = Object.keys(obj).map(function(k) {
      var v = obj[k];
      return { Key: k, Value: (v !== null && typeof v === "object") ? JSON.stringify(v) : String(v) };
    });
    panel.mainGrid.setData(rows, ["Key", "Value"]);
  }

  function renderArrayInGrid(arr) {
    if (!arr || arr.length === 0) {
      panel.mainGrid.setData([{ Info: "Empty array" }], ["Info"]);
      return;
    }
    if (typeof arr[0] !== "object" || arr[0] === null) {
      panel.mainGrid.setData(arr.map(function(v, i) { return { Index: i, Value: String(v) }; }), ["Index", "Value"]);
      return;
    }
    var colSet = {};
    for (var i = 0; i < Math.min(arr.length, 50); i++) {
      if (arr[i] && typeof arr[i] === "object") {
        Object.keys(arr[i]).forEach(function(k) { colSet[k] = true; });
      }
    }
    var cols = Object.keys(colSet);
    var rows = arr.map(function(item) {
      var r = {};
      cols.forEach(function(k) {
        var v = (item && item[k] !== undefined) ? item[k] : "";
        r[k] = (v !== null && typeof v === "object") ? JSON.stringify(v) : v;
      });
      return r;
    });
    panel.mainGrid.setData(rows, cols);
  }

  function loadJsonText(raw, label) {
    try {
      var parsed = JSON.parse(raw);
      selectedJsonNode = { key: "root", value: parsed, path: "$", isArray: Array.isArray(parsed) };
      panel.jsonTree.setData(parsed, "root");
      if (Array.isArray(parsed)) renderArrayInGrid(parsed);
      else if (parsed && typeof parsed === "object") renderObjectInGrid(parsed);
      setStatus("JSON: " + label);
    } catch (e) {
      setStatus("JSON Error: " + e.message);
    }
  }

  function parseCodeLines(url, lines) {
    lastTotalLines = lines.length;
    var ext = (url.split("?")[0].split("#")[0].split(".").pop() || "").toLowerCase();
    var fakeView = { file: 0, files: ["file." + ext], lines: { count: lines.length, get: function(i) { return { text: lines[i] || "" }; } } };
    var declRegex = (typeof NPLangs !== "undefined") ? NPLangs.getDeclRegex(fakeView) : null;
    var items = [];

    for (var i = 0; i < lines.length; i++) {
      var m = COMMENT_REGEX.exec(lines[i]);
      if (m) {
        items.push({ line: i, displayLine: String(i + 1), desc: (m[2] || "").trim(), tag: m[1].toUpperCase() });
      } else if (declRegex && typeof NPLangs !== "undefined") {
        var d = NPLangs.matchDeclaration(lines[i], declRegex);
        if (d && d.kind) items.push({ line: i, displayLine: String(i + 1), desc: d.name, tag: d.kind });
      }
    }

    var cols = [
      { label: "Line", key: "displayLine", sortKey: "line" },
      { label: "Description", key: "desc" },
      { label: "Tag", key: "tag" }
    ];
    panel.mainGrid.setData(items.length ? items : [{ displayLine: "-", desc: "No symbols found.", tag: "-" }], cols);
    setStatus("Code Outline (" + items.length + " items)");
  }

  function scanActiveTab() {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (!tabs || !tabs[0]) return;
      var tab = tabs[0];
      currentUrl = (tab.url || "").split("#")[0];

      // Direct raw fetch for GitHub blob URLs (both .json and code files)
      var ghMatch = /^https:\/\/github\.com\/([^\/]+)\/([^\/]+)\/blob\/(.+)$/.exec(currentUrl);
      if (ghMatch) {
        var rawUrl = "https://raw.githubusercontent.com/" + ghMatch[1] + "/" + ghMatch[2] + "/" + ghMatch[3];
        fetch(rawUrl).then(function(r) { return r.ok ? r.text() : null; }).then(function(txt) {
          if (!txt) return scanViaContent(tab.id);
          if (/\.json$/i.test(currentUrl)) {
            setMode("json");
            loadJsonText(txt, "GitHub Raw JSON");
          } else {
            setMode("code");
            parseCodeLines(currentUrl, txt.replace(/\r\n/g, "\n").split("\n"));
          }
        }).catch(function() { scanViaContent(tab.id); });
        return;
      }
      // Direct fetch for any .json URL (bypasses Firefox's built-in JSON viewer sandbox)
      if (/\.json(?:$|\?)/i.test(currentUrl)) {
        fetch(currentUrl)
          .then(function(r) { return r.ok ? r.text() : null; })
          .then(function(txt) {
            if (txt) {
              setMode("json");
              loadJsonText(txt, "JSON File");
            } else {
              scanViaContent(tab.id);
            }
          })
          .catch(function() { scanViaContent(tab.id); });
        return;
      }

      scanViaContent(tab.id);
    });
  }

  function scanViaContent(tabId) {
    chrome.tabs.sendMessage(tabId, { action: "GET_PAGE_DATA" }, function(resp) {
      if (chrome.runtime.lastError || !resp) {
        setStatus("Reload page to scan.");
        return;
      }
      if (resp.kind === "json") {
        setMode("json");
        loadJsonText(resp.raw, resp.source);
      } else {
        setMode("code");
        parseCodeLines(resp.url || currentUrl, resp.lines || []);
      }
    });
  }

  function sendJump(lineIdx) {
    chrome.tabs.query({ active: true, currentWindow: true }, function(tabs) {
      if (tabs && tabs[0]) chrome.tabs.sendMessage(tabs[0].id, { action: "JUMP_LINE", line: lineIdx, totalLines: lastTotalLines });
    });
  }

  chrome.tabs.onActivated.addListener(scanActiveTab);
  chrome.tabs.onUpdated.addListener(function(tabId, info) {
    if (info.url || info.status === "complete") setTimeout(scanActiveTab, 300);
  });

  setMode("code");
  scanActiveTab();
})();
