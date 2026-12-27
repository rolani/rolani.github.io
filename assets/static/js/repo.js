const escapeHtml = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

const formatDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString("en-CA", { month: "short", year: "numeric", timeZone: "UTC" });

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url} returned ${response.status}`);
  return response.json();
}

// Last push per repository, cached for the visit because GitHub limits anonymous requests.
async function fetchPushDates() {
  const cached = sessionStorage.getItem("repo-push-dates");
  if (cached) return JSON.parse(cached);
  const repos = await fetchJson("https://api.github.com/users/rolani/repos?per_page=100");
  const dates = Object.fromEntries(repos.map((repo) => [repo.name, repo.pushed_at]));
  sessionStorage.setItem("repo-push-dates", JSON.stringify(dates));
  return dates;
}

async function loadProjects() {
  const grid = document.getElementById("repo-card");
  const filters = document.getElementById("repo-filters");
  if (!grid || !filters) return;

  const repos = await fetchJson("assets/static/json/repos.json");
  grid.innerHTML = repos
    .map(
      (repo) => `
      <article class="card project-card" data-category="${escapeHtml(repo.category)}">
        <p class="project-meta">${escapeHtml(repo.category)} · Updated <span data-repo="${escapeHtml(repo.name)}">${formatDate(repo.date)}</span></p>
        <h3><a href="${escapeHtml(repo.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(repo.name)}</a></h3>
        <p>${escapeHtml(repo.description)}</p>
        <p class="project-tech">${escapeHtml(repo.tech)}</p>
      </article>`
    )
    .join("");

  const categories = ["All", ...new Set(repos.map((repo) => repo.category))];
  filters.innerHTML = categories
    .map((name, i) => `<button type="button" aria-pressed="${i === 0}">${escapeHtml(name)}</button>`)
    .join("");
  filters.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    filters.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    grid.querySelectorAll("[data-category]").forEach((card) => {
      card.hidden = button.textContent !== "All" && card.dataset.category !== button.textContent;
    });
  });

  // If GitHub is unavailable, the dates from repos.json stay on the cards.
  const dates = await fetchPushDates().catch(() => ({}));
  grid.querySelectorAll("[data-repo]").forEach((node) => {
    const pushed = dates[node.dataset.repo];
    if (pushed) node.textContent = formatDate(pushed);
  });
}

async function loadLatestPosts() {
  const list = document.getElementById("latest-posts");
  if (!list) return;
  const posts = await fetchJson("assets/static/blog/posts/index.json");
  list.innerHTML = posts
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map(
      (post) => `
      <article class="card">
        <p class="project-meta">${formatDate(post.date)}</p>
        <h3><a href="./blog/post.html?slug=${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a></h3>
        <p>${escapeHtml(post.excerpt)}</p>
      </article>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  loadProjects().catch(console.error);
  loadLatestPosts().catch(console.error);
});
