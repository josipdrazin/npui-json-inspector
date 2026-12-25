/*  Visit my other projects on github  */
/* https://github.com/josipdrazin/html-slideshow-builder */
/* https://github.com/josipdrazin/npp-edge-dock */
/* https://github.com/josipdrazin/jn-npp-ui */
/* https://github.com/josipdrazin/npui-json-inspector */
/* https://github.com/josipdrazin/npui-outliner-ext */

(function() {
	var _docks = {};

	function inherit(Child, Parent) {
		function F() {}
		F.prototype = Parent.prototype;
		Child.prototype = new F();
		Child.prototype.constructor = Child;
	}

	var DEFAULT_CSS =
	"body { font-family: 'Segoe UI', Tahoma, sans-serif; font-size: 12px; margin: 0; padding: 6px; background: #f5f5f5; overflow: auto; }" +
	".ui-hbox { display: table; width: 100%; table-layout: fixed; margin-bottom: 0px; padding: 3px 0px; position: relative; }" +
	".ui-hbox-cell { display: table-cell; vertical-align: middle; }" +
	".ui-hbox-cell-btn { display: table-cell; vertical-align: middle; width: 25px; text-align: right; }" +
	".ui-textbox { width: 100%; height: 22px; padding: 0 4px; border: 1px solid #ababab; box-sizing: border-box; }" +
	".ui-btn { width: 22px; height: 22px; padding: 2px; border: 1px solid transparent; background-color: transparent; background-repeat: no-repeat; background-position: center center; cursor: pointer; box-sizing: border-box; vertical-align: middle; }" +
	".ui-btn:hover { background-color: #d8eaf9; border-color: #0078d7; }" +
	".ui-btn:active { background-color: #cce4f7; border-style: inset; }" +
	".ui-button-object { width: 16px; height: 16px; background-size: 100% 100%; background-color: buttonface; color: buttontext; border: 2px outset buttonface; padding: 1px 1px; cursor: pointer; display: inline-block; }" +
	".ui-button-object:hover { background-color: #E6F1FB; border-color: #0078d7; }" +
	".ui-button-object:active { border-style: inset; padding: 2px 0px 0px 2px; }" +
	".ui-list { overflow-y: auto; }" +
	".ui-list-item { padding: 4px 6px; margin-bottom: 2px; background: #ffffff; border: 1px solid #ddd; cursor: pointer; }" +
	".ui-list-item:hover { background-color: #e5f1fb; border-color: #0078d7; }" +
	".ui-list-item:active { background-color: #cce4f7; }" +
	".ui-split { display: table; width: 100%; height: calc(100vh - 42px); table-layout: fixed; }" +
	".ui-split-left { display: table-cell; width: 240px; vertical-align: top; border-right: 1px solid #d0d0d0; padding-right: 6px; overflow-y: auto; }" +
	".ui-split-right { display: table-cell; vertical-align: top; padding-left: 6px; height: 100%; }" +
	".ui-empty { color: #888; font-style: italic; padding: 8px; }" +
	".ui-grid-wrap { width: 100%; border: 1px solid #ababab; background: #ffffff; overflow: auto; }" +
	".ui-grid-table { width: 100%; border-collapse: collapse; font-size: 12px; table-layout: auto; }" +
	".ui-grid-th { background: #e8e8e8; color: #222; font-weight: bold; text-align: left; padding: 4px 8px; border-right: 1px solid #ccc; border-bottom: 1px solid #ababab; cursor: pointer; white-space: nowrap; user-select: none; }" +
	".ui-grid-th:hover { background: #d8eaf9; }" +
	".ui-grid-tr { cursor: pointer; border-bottom: 1px solid #eee; }" +
	".ui-grid-tr:nth-child(even) { background: #f9f9f9; }" +
	".ui-grid-tr:hover { background: #e5f1fb; }" +
	".ui-grid-tr-selected { background: #cce4f7 !important; color: #000; }" +
	".ui-grid-td { padding: 3px 8px; border-right: 1px solid #eee; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 300px; }" +
	".ui-menu { position: absolute; top: 28px; right: 6px; width: 180px; background: #f5f5f5; border: 1px solid #ababab; box-shadow: 2px 2px 4px rgba(0,0,0,0.15); list-style: none; margin: 0; padding: 2px; z-index: 100; }" +
	".ui-menu-item { padding: 4px 8px; cursor: pointer; }" +
	".ui-menu-item:hover { background-color: #0078d7; color: #ffffff; }" +
	".ui-tree { width: 100%; border: 1px solid #ababab; background: #ffffff; overflow: auto; padding: 4px; box-sizing: border-box; font-family: Consolas, 'Courier New', monospace; font-size: 12px; }" +
	".ui-tree-node { user-select: none; }" +
	".ui-tree-row { padding: 2px 4px; cursor: pointer; white-space: nowrap; border-radius: 2px; }" +
	".ui-tree-row:hover { background: #e5f1fb; }" +
	".ui-tree-row-selected { background: #cce4f7 !important; }" +
	".ui-tree-toggle { display: inline-block; width: 14px; text-align: center; color: #555; font-weight: bold; }" +
	".ui-tree-key { color: #881391; font-weight: bold; }" +
	".ui-tree-str { color: #c41a16; }" +
	".ui-tree-num { color: #1c00cf; }" +
	".ui-tree-bool { color: #0d22aa; font-weight: bold; }" +
	".ui-tree-meta { color: #777; font-style: italic; }" +
	".ui-tree-children { padding-left: 16px; border-left: 1px dotted #ccc; margin-left: 6px; }" +
	".ui-tree-match { background-color: #fde047; color: #000000; border-radius: 2px; padding: 0 1px; }" +
	".ui-v-resizer { height: 5px; background: #e0e0e0; border-top: 1px solid #ccc; border-bottom: 1px solid #ccc; cursor: row-resize; margin: 2px 0; }" +
	".ui-v-resizer:hover, .ui-v-resizer-active { background: #0078d7; }" +
	".ui-grid-th { position: relative; }" +
	".ui-col-resizer { position: absolute; top: 0; right: 0; width: 5px; height: 100%; cursor: col-resize; user-select: none; }" +
	".ui-col-resizer:hover { background: #0078d7; }" +
	".ui-statusbar { display: table; width: 100%; table-layout: fixed; height: 22px; background: #ebebeb; border-top: 1px solid #cccccc; padding: 0 6px; box-sizing: border-box; font-size: 11px; color: #444444; margin-top: 3px; }" +
	".ui-statusbar-text { display: table-cell; vertical-align: middle; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }" +
	".ui-statusbar-right { display: table-cell; vertical-align: middle; text-align: right; white-space: nowrap; width: 70px; }" +
	".ui-donate-link { color: #0066cc; text-decoration: none; cursor: pointer; font-weight: 500; }" +
	".ui-donate-link:hover { text-decoration: underline; color: #004c99; }" +
	"html, body { height: 100%; margin: 0; padding: 0; overflow: hidden; }" +
	"body { font-family: 'Segoe UI', Tahoma, sans-serif; font-size: 12px; padding: 6px; background: #f5f5f5; box-sizing: border-box; display: flex; flex-direction: column; }" +
	".ui-vbox { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }" +
	".ui-hbox, .ui-statusbar { flex: 0 0 auto; }" +
	".ui-grid-container { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }" +
	".ui-grid-wrap { width: 100%; flex: 1 1 auto; min-height: 0; border: 1px solid #ababab; background: #ffffff; overflow: auto; }" +
	".ui-hidden { display: none !important; }";

	// --- Base Widget ---

	function Widget(parent, tag, props) {
		this._parent = parent || null;
		this._win = parent ? (parent._win || parent) : null;
		this._children = [];
		this._node = null;

			if (this._win && tag) {
				this._node = this._win._createNode(tag, props);
				if (parent && parent._containerNode) {
					parent._containerNode().appendChild(this._node);
					parent._children.push(this);
				}
			}
	}

	Widget.prototype._containerNode = function() { return this._node; };

	var TRACKED_DOM_EVENTS = [
	"click", "dblclick", "mousedown", "mouseup", "contextmenu",
	"keydown", "keyup", "keypress",
	"focus", "blur", "change", "submit", "resize", "scroll"
	];

	Widget.prototype._emit = function(evtName, domEvent) {
		var i;
		if (this._anyListeners) {
			for (i = 0; i < this._anyListeners.length; i++) {
				this._anyListeners[i].call(this, evtName, this, domEvent);
			}
			}
		if (this._win && this._win !== this && this._win._anyListeners) {
			for (i = 0; i < this._win._anyListeners.length; i++) {
				this._win._anyListeners[i].call(this._win, evtName, this, domEvent);
			}
		}
	};

	Widget.prototype.on = function(evt, fn) {
		var self = this;

			if (evt === "*") {
				if (!this._anyListeners) this._anyListeners = [];
				this._anyListeners.push(fn);

					if (this._node && !this._wildcardBound) {
						this._wildcardBound = true;
						for (var i = 0; i < TRACKED_DOM_EVENTS.length; i++) {
							(function(evName) {
								self._node.addEventListener(evName, function(e) {
									self._emit(evName, e);
								}, false);
							})(TRACKED_DOM_EVENTS[i]);
						}
				}
				return this;
		}

			if (this._node) {
				this._node["on" + evt] = function(e) {
					self._emit(evt, e);
					return fn.call(self, self, e);
				};
		}
		return this;
	};

	Widget.prototype.show = function() {
		if (this._node) this._node.classList.remove("ui-hidden");
		return this;
	};

	Widget.prototype.hide = function() {
		if (this._node) this._node.classList.add("ui-hidden");
		return this;
	};

	Widget.prototype.toggle = function() {
		if (this._node) this._node.classList.toggle("ui-hidden");
		return this;
	};

	Widget.prototype.clear = function() {
		if (this._node) {
			this._node.innerHTML = "";
			this._children = [];
		}
		return this;
	};

		// --- Declarative Layout Parser ---

	function _splitDslTop(str, sep) {
		var parts = [], buf = [], depth = 0;
		for (var i = 0; i < str.length; i++) {
			var ch = str.charAt(i);
			if (ch === "(") depth++;
			else if (ch === ")" && depth > 0) depth--;
			if (ch === sep && depth === 0) {
				var tok = buf.join("").trim();
				if (tok) parts.push(tok);
				buf = [];
			} else {
				buf.push(ch);
			}
		}
		var tail = buf.join("").trim();
		if (tail) parts.push(tail);
		return parts;
	}

	function _parseDslNode(expr) {
		expr = expr.trim();
		var m = /^([a-zA-Z_$][\w$]*)(?:\(([\s\S]*)\))?(?:::?([^@]+))?(?:@([\w.$]+))?$/.exec(expr);
		if (!m) return { name: "", inner: expr, size: "", type: "", isRowDim: false };
		return {
			name: m[1] || "",
			inner: m[2] || "",
			size: (m[3] || "").trim(),
			type: (m[4] || "").trim(),
			isRowDim: expr.indexOf("::") !== -1
		};
	}

	function _instantiateDslWidget(typePath, containerWidget, cfg) {
		var clean = (typePath || "").replace(/^(?:NPPUI|NPUI)\./, "");
		cfg = cfg || {};
		switch (clean) {
			case "HBox":       return new HBox(containerWidget);
			case "VBox":       return new VBox(containerWidget);
			case "TextBox":    return new TextBox(containerWidget, cfg.placeholder);
			case "IconButton": return new IconButton(containerWidget, cfg.icon, cfg.title);
			case "Label":      return new Label(containerWidget, cfg.text, cfg.className);
			case "ListView":   return new ListView(containerWidget, cfg.emptyText);
			case "GridView":
				if (cfg.showFilter === undefined && !cfg.filterBox) cfg.showFilter = false;
				return new GridView(containerWidget, cfg);
			case "SplitPane":  return new SplitPane(containerWidget);
			case "TreeView":   return new TreeView(containerWidget, cfg);
			default:           return new Widget(containerWidget, "div", {});
		}
	}

	Widget.prototype.Layout = function(dsl, configMap) {
		var rootHost = this;
		var win = this._win || this;
		configMap = configMap || {};

		function applySize(widget, spec) {
			var node = widget._node;
			if (!node || !spec.size) return;
			var target = (node.parentNode && node.parentNode.classList.contains("ui-hbox-cell"))
			? node.parentNode
			: node;

			if (/(px|%|em|rem)$/.test(spec.size)) {
				if (spec.isRowDim || spec.type.indexOf("VBox") !== -1) {
					target.style.height = spec.size;
				} else {
					target.style.width = spec.size;
				}
			}
		}

		function applyConfig(w, cfg) {
			if (!w || !cfg) return;
			if (cfg.hidden) w.hide();

			for (var k in cfg) {
				if (!cfg.hasOwnProperty(k) || typeof cfg[k] !== "function") continue;
				if (k === "onSelect") {
					if (w.onSelect) w.onSelect(cfg[k]);
					else w._onSelect = cfg[k];
				} else if (k === "onSubmit" && w.onSubmit) {
					w.onSubmit(cfg[k]);
				} else if (k === "onSort" && w.onSort) {
					w.onSort(cfg[k]);
				} else if (k.indexOf("on") === 0 && w.on) {
					w.on(k.slice(2).toLowerCase(), cfg[k]);
				}
			}
		}

		function build(expr, parentWidget) {
			var cols = _splitDslTop(expr, "|");
			if (cols.length > 1) {
				var hb = new HBox(parentWidget);
				for (var c = 0; c < cols.length; c++) build(cols[c], hb);
				return hb;
			}

			var rows = _splitDslTop(expr, "/");
			if (rows.length > 1) {
				var vb = new VBox(parentWidget);
				for (var r = 0; r < rows.length; r++) build(rows[r], vb);
				return vb;
			}

			var spec = _parseDslNode(expr);
			var cfg = spec.name ? (configMap[spec.name] || {}) : {};
			var w = _instantiateDslWidget(spec.type, parentWidget, cfg);

			if (spec.name) {
				if (w._node) w._node.id = spec.name;
				rootHost[spec.name] = w;
				if (win !== rootHost) win[spec.name] = w;
			}

			applySize(w, spec);
			applyConfig(w, cfg);

			if (spec.inner) {
				var children = _splitDslTop(spec.inner, ",");
				for (var k = 0; k < children.length; k++) {
					build(children[k], w);
				}
			}
			return w;
		}

		this.clear();
		build(dsl, this);
		return this;
	};
	
	function makeVerticalResizer(parent, topWidget, bottomWidget, minPx) {
		minPx = minPx || 60;
		var bar = new Widget(parent, "div", { className: "ui-v-resizer", title: "Drag to resize" });
		var topEl = topWidget._wrap ? topWidget._wrap._node : topWidget._node;
		var botEl = bottomWidget._wrap ? bottomWidget._wrap._node : bottomWidget._node;

		bar._node.addEventListener("mousedown", function(e) {
			e.preventDefault();
			bar._node.classList.add("ui-v-resizer-active");
			document.body.style.userSelect = "none";
			document.body.style.cursor = "row-resize";

			var startY = e.clientY;
			var startTopH = topEl.getBoundingClientRect().height;
			var startBotH = botEl.getBoundingClientRect().height;
			var totalH = startTopH + startBotH;

			function onMove(ev) {
				var dy = ev.clientY - startY;
				var newTop = Math.max(minPx, Math.min(totalH - minPx, startTopH + dy));
				var newBot = totalH - newTop;
				topEl.style.height = newTop + "px";
				botEl.style.height = newBot + "px";
			}

			function onUp() {
				bar._node.classList.remove("ui-v-resizer-active");
				document.body.style.userSelect = "";
				document.body.style.cursor = "";
				document.removeEventListener("mousemove", onMove);
				document.removeEventListener("mouseup", onUp);
			}

			document.addEventListener("mousemove", onMove);
			document.addEventListener("mouseup", onUp);
		});
		return bar;
	}


	// --- Top-Level DockPanel (Browser Container / Extension SidePanel) ---

	function DockPanel(cfg) {
		cfg = cfg || {};
		var dockCfg = cfg.dockable || {};
		var name = dockCfg.name;

		if (name && _docks[name]) {
			return _docks[name];
		}

		this._cfg = cfg;
		this._win = this;
		this._children = [];
		this._isVisible = true;
		this._doc = document;
		if (!document.getElementById("npui-default-css")) {
			var styleEl = document.createElement("style");
			styleEl.id = "npui-default-css";
			var hostCss = cfg.container
				? ""
				: "html, body { height: 100%; margin: 0; padding: 0; overflow: hidden; } " +
				  "body { padding: 6px; box-sizing: border-box; display: flex; flex-direction: column; } ";
			styleEl.textContent = hostCss + DEFAULT_CSS + (cfg.css || "");
			document.head.appendChild(styleEl);
		}

		if (cfg.container) {
			this._node = (typeof cfg.container === "string")
				? document.getElementById(cfg.container)
				: cfg.container;
		} else {
			this._node = document.body;
		}
		if (name) _docks[name] = this;
	}
	inherit(DockPanel, Widget);
	DockPanel.get = function(name) {
		return _docks[name] || null;
	};
	DockPanel.prototype._createNode = function(tag, props) {
		var node = this._doc.createElement(tag);
		if (props) {
			for (var k in props) {
				if (!props.hasOwnProperty(k)) continue;
				if (k === "className") node.className = props[k];
				else if (k === "style") node.style.cssText = props[k];
				else if (k === "text") node.textContent = props[k];
				else node.setAttribute(k, props[k]);
			}
		}
		return node;
	};
	DockPanel.prototype.show = function() {
		this._isVisible = true;
		if (this._node) this._node.style.display = "";
		return this;
	};
	DockPanel.prototype.hide = function() {
		this._isVisible = false;
		if (this._node) this._node.style.display = "none";
		return this;
	};
	DockPanel.prototype.toggle = function() {
		return this._isVisible ? this.hide() : this.show();
	};
	DockPanel.prototype.close = function() {
		this.hide();
		var name = this._cfg && this._cfg.dockable && this._cfg.dockable.name;
		if (name && _docks[name]) delete _docks[name];
	};
	var _origWidgetLayout = Widget.prototype.Layout;
	DockPanel.prototype.Layout = function(dsl, configMap) {
		_origWidgetLayout.call(this, dsl, configMap);
		if (this._cfg && (this._cfg.statusBar || this._cfg.donateUrl) && !this.statusBar) {
			this.statusBar = new StatusBar(this, {
				text: this._cfg.statusText || "Ready",
				donateUrl: this._cfg.donateUrl,
				donateText: this._cfg.donateText
			});
		}
		return this;
	};

	// --- Layout & Controls ---
		function HBox(parent) {
			Widget.call(this, parent, "div", { className: "ui-hbox" });
	}
	inherit(HBox, Widget);
	function VBox(parent) {
		Widget.call(this, parent, "div", { className: "ui-vbox" });
	}
	inherit(VBox, Widget);
	function TextBox(parent, placeholder) {
		var cell = new Widget(parent, "div", { className: "ui-hbox-cell" });
		Widget.call(this, cell, "input", { type: "text", className: "ui-textbox", placeholder: placeholder || "" });
	}
	inherit(TextBox, Widget);
	TextBox.prototype.getValue = function() { return this._node.value; };
	TextBox.prototype.setValue = function(v) { this._node.value = v; return this; };
	function IconButton(parent, icon, tooltip) {
		var cell = new Widget(parent, "div", { className: "ui-hbox-cell-btn" });
		var src = icon || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
		Widget.call(this, cell, "input", {
			type: "image",
			src: src,
			className: "ui-button-object",
			title: tooltip || ""
		});
	}
	inherit(IconButton, Widget);
	function Label(parent, text, className) {
		Widget.call(this, parent, "span", { className: className || "", text: text || "" });
	}
	inherit(Label, Widget);
	Label.prototype.getText = function(t) { return this._node.textContent; };
	Label.prototype.setText = function(t) { this._node.textContent = t; return this; };
	function StatusBar(parent, cfg) {
		cfg = cfg || {};
		Widget.call(this, parent, "div", { className: "ui-statusbar" });

		this._textCell = new Widget(this, "div", {
			className: "ui-statusbar-text",
			text: cfg.text || "Ready"
		});

		this._rightCell = new Widget(this, "div", { className: "ui-statusbar-right" });

		if (cfg.donateUrl) {
			this.setDonateLink(cfg.donateUrl, cfg.donateText);
		}
	}
	inherit(StatusBar, Widget);

	StatusBar.prototype.setText = function(msg) {
		this._textCell._node.textContent = msg || "";
		this._textCell._node.title = msg || "";
		return this;
	};

	StatusBar.prototype.setDonateLink = function(url, label) {
		if (!url) return this;
		this._rightCell.clear();
		var link = new Widget(this._rightCell, "a", {
			className: "ui-donate-link",
			text: label || "♥ Donate",
			title: "Support this project"
		});
		link.on("click", function(w, e) {
			if (e && e.preventDefault) e.preventDefault();
			if (typeof chrome !== "undefined" && chrome.tabs && chrome.tabs.create) {
				chrome.tabs.create({ url: url });
			} else if (typeof window !== "undefined" && window.open) {
				window.open(url, "_blank");
			}
		});
		return this;
	};

	function ListView(parent, emptyText) {
		Widget.call(this, parent, "div", { className: "ui-list" });
		this._emptyText = emptyText || "No items.";
	}
	inherit(ListView, Widget);
	ListView.prototype.addItem = function(renderFn) {
		var item = new Widget(this, "div", { className: "ui-list-item" });
		if (renderFn) renderFn(item);
		return item;
	};
	ListView.prototype.showEmpty = function() {
		this.clear();
		new Widget(this, "div", { className: "ui-empty", text: this._emptyText });
	};
	ListView.prototype.setData = function(rows, onRowClick) {
		this.clear();
		if (!rows || rows.length === 0) {
			this.showEmpty();
			return this;
		}
		var self = this;
		for (var i = 0; i < rows.length; i++) {
			(function(bm) {
				var itemRow = self.addItem(function(row) {
					if (bm.tag) new Label(row, bm.tag + " ", "bm-tag");
					if (bm.displayLine !== "" && bm.displayLine !== undefined) {
						new Label(row, "Line " + bm.displayLine + "\n", "bm-line");
					}
					new Label(row, " " + (bm.desc || ""), "bm-desc");
				});
				if (onRowClick || self._onSelect) {
					itemRow.on("click", function() {
						if (onRowClick) onRowClick(bm);
						else if (self._onSelect) self._onSelect([bm]);
					});
				}
			})(rows[i]);
		}
		return this;
	};
	function sortObjectsByKey(arr, key, asc) {
		if (!arr || arr.length <= 1 || !key) return arr;
		var dir = (asc === false) ? -1 : 1;
		arr.sort(function(a, b) {
			var aPin = !!(a && a.isCustom);
			var bPin = !!(b && b.isCustom);
			if (aPin !== bPin) return aPin ? -1 : 1;
			var va = a ? a[key] : null;
			var vb = b ? b[key] : null;
			if (va === vb) return 0;
			if (va === null || va === undefined) return -1 * dir;
			if (vb === null || vb === undefined) return 1 * dir;
			var na = Number(va), nb = Number(vb);
			if (!isNaN(na) && !isNaN(nb) && String(va) !== "" && String(vb) !== "") {
				return (na < nb ? -1 : 1) * dir;
			}
			var sa = String(va).toLowerCase(), sb = String(vb).toLowerCase();
			return (sa < sb ? -1 : (sa > sb ? 1 : 0)) * dir;
		});
		return arr;
	}
	// --- PopupMenu ---
	var _popups = [];
	function hideAllPopups(exceptMenu) {
		for (var i = 0; i < _popups.length; i++) {
			if (_popups[i] !== exceptMenu) {
				_popups[i].hide();
			}
		}
	}
	function PopupMenu(parent) {
		Widget.call(this, parent, "ul", { className: "ui-menu ui-hidden" });
		_popups.push(this);
		var doc = this._win._doc;
		if (!doc._popupAutoCloseBound) {
			doc._popupAutoCloseBound = true;
			doc.addEventListener("click", function(e) {
				if (!e.target.closest || !e.target.closest(".ui-menu")) {
					hideAllPopups(null);
				}
			}, false);
			window.addEventListener("blur", function() {
				hideAllPopups(null);
			}, false);
		}
	}
	inherit(PopupMenu, Widget);
	PopupMenu.prototype.show = function() {
		hideAllPopups(this);
		return Widget.prototype.show.call(this);
	};
	PopupMenu.prototype.toggle = function() {
		if (window.event) window.event.stopPropagation();
		var isHidden = !this._node || this._node.classList.contains("ui-hidden");
		return isHidden ? this.show() : this.hide();
	};
	PopupMenu.prototype.addItem = function(text, onClick) {
		var menu = this;
		var item = new Widget(this, "li", { className: "ui-menu-item", text: text });
		item.on("click", function() {
			menu.hide();
			if (onClick) onClick();
		});
		return item;
	};
	PopupMenu.prototype.addCheckboxItem = function(label, checked, fn) {
		var doc = this._win._doc;
		var self = this;
		var row = doc.createElement("div");
		row.className = "ui-menu-item";
		var checkbox = doc.createElement("input");
		checkbox.type = "checkbox";
		checkbox.checked = !!checked;
		checkbox.style.marginRight = "6px";
		checkbox.style.verticalAlign = "middle";
		row.appendChild(checkbox);
		row.appendChild(doc.createTextNode(label));
		row.onclick = function(e) {
			if (e.target !== checkbox) {
				checkbox.checked = !checkbox.checked;
			}
			self.hide();
			if (fn) fn(checkbox.checked, checkbox);
		};
		this._node.appendChild(row);
		return checkbox;
	};
	PopupMenu.prototype.addRadioItem = function(label, groupName, checked, fn) {
		var doc = this._win._doc;
		var self = this;
		var row = doc.createElement("div");
		row.className = "ui-menu-item";
		var radio = doc.createElement("input");
		radio.type = "radio";
		radio.name = groupName || "ui-menu-radio";
		radio.checked = !!checked;
		radio.style.marginRight = "6px";
		radio.style.verticalAlign = "middle";
		row.appendChild(radio);
		row.appendChild(doc.createTextNode(label));
		row.onclick = function() {
			var inputs = self._node.querySelectorAll('input[type="radio"]');
			for (var i = 0; i < inputs.length; i++) {
				if (inputs[i].name === radio.name) inputs[i].checked = false;
			}
			radio.checked = true;
			self.hide();
			if (fn) fn(radio);
		};
		this._node.appendChild(row);
		return radio;
	};
	PopupMenu.prototype.showAt = function(evtOrX, y) {
		if (window.event) window.event.stopPropagation();
		this.show();
		var doc = this._win._doc;
		var menuEl = this._node;
		var x = (typeof evtOrX === "object" && evtOrX !== null) ? evtOrX.clientX : Number(evtOrX || 0);
		var posY = (typeof evtOrX === "object" && evtOrX !== null) ? evtOrX.clientY : Number(y || 0);
		var panelW = doc.documentElement.clientWidth || doc.body.clientWidth;
		var panelH = doc.documentElement.clientHeight || doc.body.clientHeight;
		var menuW = menuEl.offsetWidth;
		var menuH = menuEl.offsetHeight;
		var finalX = (x + menuW > panelW) ? Math.max(4, x - menuW) : Math.max(4, x);
		var finalY = (posY + menuH > panelH) ? Math.max(4, posY - menuH) : Math.max(4, posY);
		menuEl.style.right = "auto";
		menuEl.style.left = finalX + "px";
		menuEl.style.top = finalY + "px";
		return this;
	};
	PopupMenu.prototype.showBelow = function(targetWidget) {
		if (window.event) window.event.stopPropagation();
		var isHidden = !this._node || this._node.classList.contains("ui-hidden");
		if (!isHidden) return this.hide();
		if (!targetWidget || !targetWidget._node) return this.show();
		var rect = targetWidget._node.getBoundingClientRect();
		return this.showAt(rect.left, rect.bottom + 2);
	};
	PopupMenu.prototype.setRadio = function(groupName, index) {
		if (!this._node) return;
		var inputs = this._node.querySelectorAll('input[type="radio"]');
		var idx = 0;
		for (var i = 0; i < inputs.length; i++) {
			if (inputs[i].name === groupName) {
				inputs[i].checked = (idx === index);
				idx++;
			}
		}
	};
	// --- SplitPane & GridView ---
	function SplitPane(parent) {
		Widget.call(this, parent, "div", { className: "ui-split" });
		this.left = new Widget(this, "div", { className: "ui-split-left" });
		this.right = new Widget(this, "div", { className: "ui-split-right" });
	}
	inherit(SplitPane, Widget);
	function GridView(parent, cfg) {
		cfg = cfg || {};
		Widget.call(this, parent, "div", { className: "ui-grid-container" });
		this._rows = [];
		this._filtered = [];
		this._columns = cfg.columns || null;
		this._colWidths = {};
		this._sortCol = null;
		this._sortAsc = true;
		this._selectedMap = {};
		this._multiSelect = (cfg.multiSelect !== false);
		this._onSubmit = cfg.onSubmit || null;
		this._onSelect = cfg.onSelect || null;
		this._onSort = cfg.onSort || null;
		var self = this;
		if (cfg.filterBox) {
			this._filterBox = cfg.filterBox;
			this._filterBox.on("keyup", function() { self._applyFilter(); });
		} else if (cfg.showFilter !== false) {
			var bar = new HBox(this);
			this._filterBox = new TextBox(bar, cfg.placeholder || "Filter...").on("keyup", function() {
				self._applyFilter();
			});
		} else {
			this._filterBox = null;
		}
		this._wrap = new Widget(this, "div", {
			className: "ui-grid-wrap",
			style: cfg.height ? ("height:" + cfg.height + ";") : "height:220px;"
		});
		if (cfg.rows) {
			this.setData(cfg.rows, cfg.columns);
		}
	}
	inherit(GridView, Widget);
	function normalizeColumns(columns, firstRow) {
		var out = [];
		var k;
		if (!columns) {
			if (firstRow && typeof firstRow === "object") {
				for (k in firstRow) {
					if (firstRow.hasOwnProperty(k)) out.push({ label: k, key: k });
				}
			}
			return out;
		}
		if (Array.isArray(columns)) {
			for (var i = 0; i < columns.length; i++) {
				var col = columns[i];
				if (typeof col === "string") {
					out.push({ label: col, key: col });
					} else if (col && col.key) {
					var normCol = { label: col.label || col.key, key: col.key };
					for (var prop in col) {
						if (col.hasOwnProperty(prop) && prop !== "label" && prop !== "key") {
							normCol[prop] = col[prop];
						}
					}
					out.push(normCol);
				}
			}
			return out;
		}
		if (typeof columns === "object") {
			for (k in columns) {
				if (columns.hasOwnProperty(k)) out.push({ label: k, key: columns[k] });
			}
		}
		return out;
	}
	GridView.prototype.setData = function(rows, columns) {
		this._rows = rows || [];
		this._selectedMap = {};
		if (columns) {
			this._colSpecs = normalizeColumns(columns, this._rows[0]);
			} else if (!this._colSpecs && this._rows.length > 0) {
			this._colSpecs = normalizeColumns(this._columns, this._rows[0]);
		}
		this._applyFilter();
		return this;
	};
	GridView.prototype.sortBy = function(key, asc) {
		this._sortCol = key || null;
		this._sortAsc = (asc !== false);
		if (this._sortCol) this._applySort();
		this._renderTable();
	};
	GridView.prototype._applySort = function() {
		if (!this._sortCol) return;
		sortObjectsByKey(this._filtered, this._sortCol, this._sortAsc);
	};
	GridView.prototype._applyFilter = function() {
		var q = this._filterBox ? this._filterBox.getValue().trim().toLowerCase() : "";
		var cols = this._colSpecs || [];
		var out = [];
		if (!q) {
			out = this._rows.slice(0);
		} else {
			var words = q.split(/\s+/);
			for (var i = 0; i < this._rows.length; i++) {
				var row = this._rows[i];
				var rowText = "";
				for (var c = 0; c < cols.length; c++) {
					var val = row[cols[c].key];
					if (val !== null && val !== undefined) rowText += " " + String(val);
				}
				rowText = rowText.toLowerCase();
				var ok = true;
				for (var w = 0; w < words.length; w++) {
					if (rowText.indexOf(words[w]) === -1) { ok = false; break; }
				}
				if (ok) out.push(row);
			}
		}
		this._filtered = out;
		this._applySort();
		this._renderTable();
	};

	GridView.prototype._renderTable = function() {
		var doc = this._win._doc;
		var cols = this._colSpecs || [];
		var rows = this._filtered;
		var self = this;

		this._wrap.clear();
		if (cols.length === 0) return;

		var hasCustomWidths = false;
		if (this._colWidths) {
			for (var wk in this._colWidths) {
				if (this._colWidths.hasOwnProperty(wk)) { hasCustomWidths = true; break; }
			}
		}

		var table = doc.createElement("table");
		table.className = "ui-grid-table";
		if (hasCustomWidths) table.style.tableLayout = "fixed";

		var thead = doc.createElement("thead");
		var headTr = doc.createElement("tr");
		var thElements = [];

		for (var c = 0; c < cols.length; c++) {
			(function(colSpec) {
				var sortKey = colSpec.sortKey || colSpec.key;
				var th = doc.createElement("th");
				th.className = "ui-grid-th";
				for (var k in colSpec) {
					if (colSpec.hasOwnProperty(k) && k !== "label" && k !== "key" && k !== "sortKey") {
						if (k === "class" || k === "className") th.className += " " + colSpec[k];
						else th.setAttribute(k, colSpec[k]);
					}
				}
				var indicator = (self._sortCol === sortKey) ? (self._sortAsc ? " ▲" : " ▼") : "";
				th.textContent = colSpec.label + indicator;
				if (self._colWidths && self._colWidths[colSpec.key]) {
					th.style.width = self._colWidths[colSpec.key] + "px";
				}

				var resizer = doc.createElement("span");
				resizer.className = "ui-col-resizer";
				resizer.onclick = function(e) { e.stopPropagation(); };
				resizer.onmousedown = function(e) {
					e.preventDefault();
					e.stopPropagation();

					if (!self._colWidths) self._colWidths = {};
					var totalW = 0;
					for (var j = 0; j < thElements.length; j++) {
						var item = thElements[j];
						var w = self._colWidths[item.key] || item.el.getBoundingClientRect().width;
						self._colWidths[item.key] = w;
						item.el.style.width = w + "px";
						totalW += w;
					}
					table.style.tableLayout = "fixed";
					table.style.width = totalW + "px";

					document.body.style.userSelect = "none";
					document.body.style.cursor = "col-resize";

					var startX = e.clientX;
					var startW = self._colWidths[colSpec.key];
					var baseTotalW = totalW;

					function onColMove(ev) {
						var newW = Math.max(36, startW + (ev.clientX - startX));
						var diff = newW - startW;
						th.style.width = newW + "px";
						table.style.width = (baseTotalW + diff) + "px";
						self._colWidths[colSpec.key] = newW;
					}
					function onColUp() {
						document.body.style.userSelect = "";
						document.body.style.cursor = "";
						document.removeEventListener("mousemove", onColMove);
						document.removeEventListener("mouseup", onColUp);
					}
					document.addEventListener("mousemove", onColMove);
					document.addEventListener("mouseup", onColUp);
				};

				th.appendChild(resizer);

				th.onclick = function() {
					if (self._sortCol === sortKey) {
						self._sortAsc = !self._sortAsc;
					} else {
						self._sortCol = sortKey;
						self._sortAsc = true;
					}
					self._applySort();
					self._renderTable();
					if (self._onSort) self._onSort(self._sortCol, self._sortAsc);
				};

				thElements.push({ key: colSpec.key, el: th });
				headTr.appendChild(th);
			})(cols[c]);
		}
		thead.appendChild(headTr);
		table.appendChild(thead);

		var tbody = doc.createElement("tbody");
		for (var r = 0; r < rows.length; r++) {
			(function(rowObj, rowIdx) {
				var tr = doc.createElement("tr");
				tr.className = "ui-grid-tr" + (self._selectedMap[rowIdx] ? " ui-grid-tr-selected" : "");
				for (var c = 0; c < cols.length; c++) {
					var td = doc.createElement("td");
					td.className = "ui-grid-td";
					var cellVal = rowObj[cols[c].key];
					var text = (cellVal !== null && cellVal !== undefined) ? String(cellVal) : "";
					td.title = text;
					td.textContent = text;
					tr.appendChild(td);
				}
				tr.onclick = function(e) {
					if (!self._multiSelect || !(e && e.ctrlKey)) {
						self._selectedMap = {};
					}
					self._selectedMap[rowIdx] = !self._selectedMap[rowIdx];
					self._renderTable();
					if (self._onSelect) self._onSelect(self.getSelected());
				};
				tr.ondblclick = function() {
					self._selectedMap = {};
					self._selectedMap[rowIdx] = true;
					self._renderTable();
					if (self._onSubmit) self._onSubmit(self.getSelected());
				};
				tbody.appendChild(tr);
			})(rows[r], r);
		}
		table.appendChild(tbody);
		this._wrap._node.appendChild(table);
	};

	GridView.prototype.getSelected = function() {
		var out = [];
		for (var idx in this._selectedMap) {
			if (this._selectedMap.hasOwnProperty(idx) && this._selectedMap[idx]) {
				out.push(this._filtered[Number(idx)]);
			}
		}
		return out;
	};
	GridView.prototype.onSelect = function(fn) { this._onSelect = fn; return this; };
	GridView.prototype.onSubmit = function(fn) { this._onSubmit = fn; return this; };
	GridView.prototype.onSort = function(fn) { this._onSort = fn; return this; };
	
	function TreeView(parent, cfg) {
		cfg = cfg || {};
		Widget.call(this, parent, "div", {
			className: "ui-tree",
			style: cfg.height ? ("height:" + cfg.height + ";") : "height:260px;"
		});
		this._data = null;
		this._rootLabel = "root";
		this._query = "";
		this._selectedRow = null;
		this._onSelect = cfg.onSelect || null;
		this._expandDepth = (cfg.expandDepth !== undefined) ? cfg.expandDepth : 2;

		var self = this;
		if (cfg.filterBox) {
			this._filterBox = cfg.filterBox;
			this._filterBox.on("keyup", function() {
				self.filter(self._filterBox.getValue());
			});
		}
	}
	inherit(TreeView, Widget);

	TreeView.prototype.onSelect = function(fn) {
		this._onSelect = fn;
		return this;
	};

	TreeView.prototype.setData = function(data, rootLabel) {
		this._data = data;
		this._rootLabel = rootLabel || "root";
		this._selectedRow = null;
		this._renderCurrent();
		return this;
	};

	TreeView.prototype.filter = function(query) {
		this._query = (query || "").trim();
		this._renderCurrent();
		return this;
	};

	function _matchesWords(text, words) {
		var lower = String(text).toLowerCase();
		for (var i = 0; i < words.length; i++) {
			if (lower.indexOf(words[i]) === -1) return false;
		}
		return true;
	}

	function _pruneTreeData(key, val, words) {
		var isObj = (val !== null && typeof val === "object");
		var isArr = Array.isArray(val);
		var selfStr = isObj ? String(key) : (String(key) + " " + String(val));
		var selfMatches = _matchesWords(selfStr, words);

		if (!isObj) {
			return selfMatches ? { matched: true, value: val } : { matched: false };
		}

		// If the container key itself matches, keep its entire subtree intact
		if (selfMatches) {
			return { matched: true, value: val };
		}

		var keys = Object.keys(val);
		if (isArr) {
			var filteredArr = [];
			var keptIndices = [];
			for (var i = 0; i < keys.length; i++) {
				var idx = keys[i];
				var childRes = _pruneTreeData(idx, val[idx], words);
				if (childRes.matched) {
					filteredArr.push(childRes.value);
					keptIndices.push(idx);
				}
			}
			if (filteredArr.length > 0) {
				return { matched: true, value: filteredArr, originalKeys: keptIndices };
			}
			return { matched: false };
		}

		var filteredObj = {};
		var hasAny = false;
		for (var j = 0; j < keys.length; j++) {
			var k = keys[j];
			var res = _pruneTreeData(k, val[k], words);
			if (res.matched) {
				filteredObj[k] = res.value;
				hasAny = true;
			}
		}
		return hasAny ? { matched: true, value: filteredObj } : { matched: false };
	}

	function _appendHighlighted(doc, parentEl, text, words) {
		var str = String(text);
		if (!words || words.length === 0) {
			parentEl.appendChild(doc.createTextNode(str));
			return;
		}

		var lower = str.toLowerCase();
		var pos = 0;
		while (pos < str.length) {
			var bestIdx = -1;
			var bestLen = 0;
			for (var w = 0; w < words.length; w++) {
				if (!words[w]) continue;
				var found = lower.indexOf(words[w], pos);
				if (found !== -1 && (bestIdx === -1 || found < bestIdx)) {
					bestIdx = found;
					bestLen = words[w].length;
				}
			}

			if (bestIdx === -1) {
				parentEl.appendChild(doc.createTextNode(str.slice(pos)));
				break;
			}

			if (bestIdx > pos) {
				parentEl.appendChild(doc.createTextNode(str.slice(pos, bestIdx)));
			}
			var mark = doc.createElement("mark");
			mark.className = "ui-tree-match";
			mark.textContent = str.slice(bestIdx, bestIdx + bestLen);
			parentEl.appendChild(mark);
			pos = bestIdx + bestLen;
		}
	}

	TreeView.prototype._renderCurrent = function() {
		this.clear();
		if (this._data === undefined) return;

		var words = this._query ? this._query.toLowerCase().split(/\s+/) : [];
		if (words.length === 0) {
			this._renderNode(this._node, this._rootLabel, this._data, "$", 0, [], false);
			return;
		}

		var pruned = _pruneTreeData(this._rootLabel, this._data, words);
		if (!pruned.matched) {
			new Widget(this, "div", { className: "ui-empty", text: 'No matches for "' + this._query + '".' });
			return;
		}

		this._renderNode(this._node, this._rootLabel, pruned.value, "$", 0, words, true, pruned.originalKeys);
	};

	TreeView.prototype._renderNode = function(container, key, val, path, depth, words, forceExpand, originalKeys) {
		var doc = this._win._doc;
		var self = this;
		var isObj = (val !== null && typeof val === "object");
		var isArr = Array.isArray(val);
		var keys = isObj ? Object.keys(val) : [];
		var hasChildren = isObj && keys.length > 0;
		var startExpanded = hasChildren && (forceExpand || depth < this._expandDepth);

		var wrap = doc.createElement("div");
		wrap.className = "ui-tree-node";

		var row = doc.createElement("div");
		row.className = "ui-tree-row";

		var toggle = doc.createElement("span");
		toggle.className = "ui-tree-toggle";
		toggle.textContent = hasChildren ? (startExpanded ? "▼" : "▶") : " ";
		row.appendChild(toggle);

		var keySpan = doc.createElement("span");
		keySpan.className = "ui-tree-key";
		_appendHighlighted(doc, keySpan, key + ": ", words);
		row.appendChild(keySpan);

		var valSpan = doc.createElement("span");
		if (isArr) {
			valSpan.className = "ui-tree-meta";
			valSpan.textContent = "Array[" + val.length + "]";
		} else if (isObj) {
			valSpan.className = "ui-tree-meta";
			valSpan.textContent = "Object{" + keys.length + "}";
		} else if (typeof val === "string") {
			valSpan.className = "ui-tree-str";
			_appendHighlighted(doc, valSpan, JSON.stringify(val), words);
		} else if (typeof val === "number") {
			valSpan.className = "ui-tree-num";
			_appendHighlighted(doc, valSpan, String(val), words);
		} else {
			valSpan.className = "ui-tree-bool";
			_appendHighlighted(doc, valSpan, String(val), words);
		}
		row.appendChild(valSpan);
		wrap.appendChild(row);

		var childBox = null;
		var built = false;

		function buildChildren() {
			if (built || !hasChildren) return;
			built = true;
			childBox = doc.createElement("div");
			childBox.className = "ui-tree-children";
			for (var i = 0; i < keys.length; i++) {
				var k = keys[i];
				var displayKey = (isArr && originalKeys && originalKeys[i] !== undefined) ? originalKeys[i] : k;
				var childPath = isArr ? (path + "[" + displayKey + "]") : (path + "." + displayKey);
				self._renderNode(childBox, displayKey, val[k], childPath, depth + 1, words, forceExpand);
			}
			wrap.appendChild(childBox);
		}

		if (startExpanded) {
			buildChildren();
		}

		row.onclick = function(e) {
			e.stopPropagation();
			if (self._selectedRow) self._selectedRow.classList.remove("ui-tree-row-selected");
			self._selectedRow = row;
			row.classList.add("ui-tree-row-selected");

			if (hasChildren) {
				if (!built) {
					buildChildren();
					toggle.textContent = "▼";
				} else {
					var hidden = childBox.classList.toggle("ui-hidden");
					toggle.textContent = hidden ? "▶" : "▼";
				}
			}

			if (self._onSelect) {
				self._onSelect({ key: key, value: val, path: path, isArray: isArr, isObject: isObj });
			}
		};

		container.appendChild(wrap);
	};

	// --- Public API ---
	window.NPUI = {
		DockPanel: 		DockPanel,
		GridView: 		GridView,
		HBox: 			HBox,
		IconButton: 		IconButton,
		Label: 			Label,
		ListView: 		ListView,
		makeVerticalResizer: 	makeVerticalResizer,
		PopupMenu: 		PopupMenu,
		sortBy: 		sortObjectsByKey,
		SplitPane: 		SplitPane,
		TextBox: 		TextBox,
		TreeView: 		TreeView,
		VBox: 			VBox,
		Widget: 		Widget
	};
})();
