const KEY = "devdesk.bookmarks.v1";
const form = document.querySelector("#bookmarkForm");
const list = document.querySelector("#bookmarkList");
const empty = document.querySelector("#empty");
const search = document.querySelector("#search");
const filters = document.querySelector("#filters");
let bookmarks = load();
let activeCategory = "All";

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function save() { localStorage.setItem(KEY, JSON.stringify(bookmarks)); }
function renderFilters() {
  const categories = ["All", ...new Set(bookmarks.map(item => item.category))];
  if (!categories.includes(activeCategory)) activeCategory = "All";
  filters.replaceChildren();
  categories.forEach(category => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `filter${category === activeCategory ? " active" : ""}`;
    button.textContent = category;
    button.addEventListener("click", () => { activeCategory = category; render(); });
    filters.append(button);
  });
}
function render() {
  renderFilters();
  const term = search.value.trim().toLowerCase();
  const visible = bookmarks.filter(item =>
    (activeCategory === "All" || item.category === activeCategory) &&
    `${item.name} ${item.url} ${item.category}`.toLowerCase().includes(term)
  );
  list.replaceChildren();
  empty.hidden = visible.length > 0;
  visible.forEach(item => {
    const li = document.createElement("li"); li.className = "bookmark";
    const main = document.createElement("div"); main.className = "bookmark-main";
    const name = document.createElement("div"); name.className = "bookmark-name"; name.textContent = item.name;
    const url = document.createElement("span"); url.className = "bookmark-url"; url.textContent = item.url;
    main.append(name, url);
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = item.category;
    const open = document.createElement("a"); open.className = "open"; open.href = item.url;
    open.target = "_blank"; open.rel = "noopener noreferrer"; open.textContent = "Open ↗";
    const remove = document.createElement("button"); remove.type = "button";
    remove.className = "remove"; remove.textContent = "Delete";
    remove.addEventListener("click", () => { bookmarks = bookmarks.filter(entry => entry.id !== item.id); save(); render(); });
    li.append(main, tag, open, remove); list.append(li);
  });
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const name = document.querySelector("#name").value.trim();
  const url = document.querySelector("#url").value.trim();
  const category = document.querySelector("#category").value;
  if (!name || !url) return;
  bookmarks.unshift({id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, name, url, category});
  save(); form.reset(); render();
});
search.addEventListener("input", render);
render();
