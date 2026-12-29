# NPUI JSON Inspector

A lightweight browser sidebar extension for Firefox and Chrome/Edge that turns raw JSON endpoints, `.json` files, and embedded JSON payloads into an interactive `TreeView` and sortable `GridView`.

![Preview Screenshot](preview.png)

## Features
* **Automatic JSON Detection:** Parses `application/json` responses, `.json` URLs, GitHub `.json` blobs, and embedded `<script type="application/json">` payloads.
* **Live Search & Highlighting:** Filter keys and primitive values in real time with `<mark>` match highlighting and automatic parent branch expansion.
* **Tree + Table Sync:** Expand nested objects in `TreeView`; clicking any `Array` or `Object` renders its rows and columns in the sortable, column-resizable `GridView` below.
* **JSONPath & Paste Drawer:** One-click copy for JSONPath (`$.items[0].id`) or raw values, plus a built-in paste drawer to inspect arbitrary JSON snippets on any tab.

## Installation (Developer / Unpacked Mode)

### Firefox
1. Open `about:debugging` and click **This Firefox**.
2. Click **Load Temporary Add-on...** and select `npui-json-inspector/manifest.json`.
3. Click the toolbar icon (or `Ctrl+B`) to open the sidebar.

### Chrome / Edge
1. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
2. Click **Load unpacked** and select the `npui-json-inspector/` folder.
3. Click the extension toolbar icon to open the Side Panel.

## Shared Core Files
`NPUI.js` is bundled locally so the extension runs self-contained with zero external dependencies.

---

## Support This Project

If these tools save you time and you'd like to support further development, you can **[support the project via Revolut](https://revolut.me/josipdrazin)** (supports cards, Apple Pay, Google Pay, and Revolut transfers).

Other ways to help:
- ⭐ **Star the repository** so more Notepad++ users can discover it
- 🐛 **Report bugs or suggest features** by opening an issue


---

## License

MIT
