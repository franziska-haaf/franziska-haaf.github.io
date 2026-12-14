async function includePartials() {
  const placeholders = document.querySelectorAll("[data-include]");
  await Promise.all(
    [...placeholders].map(async (placeholder) => {
      const response = await fetch(placeholder.dataset.include);
      if (!response.ok) throw new Error(`Could not load ${placeholder.dataset.include}: ${response.status}`);
      const template = document.createElement("template");
      template.innerHTML = await response.text();
      placeholder.replaceWith(template.content);
    })
  );
  const currentPage = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".tab").forEach((tab) => {
    if (new URL(tab.href).pathname.split("/").pop() === currentPage) {
      tab.setAttribute("aria-current", "page");
    }
  });
}

includePartials().catch((error) => console.error(error));

const portfolioOverview = document.querySelector(".portfolio-overview");
const portfolioDetail = document.querySelector(".portfolio-detail");
const portfolioGrid = document.querySelector(".portfolio-grid");
let artworkCards = [];
let artworks = null;
const backToOverview = document.querySelector(".back-to-overview");

const detailImage = document.querySelector(".detail-image");
const detailTitle = document.querySelector(".detail-title");
const detailDescription = document.querySelector(".detail-description");
const detailStatus = document.querySelector(".detail-status");

function showPortfolioOverview(moveFocus = true) {
  if (!portfolioOverview || !portfolioDetail) return;
  portfolioOverview.hidden = false;
  portfolioDetail.hidden = true;
  if (moveFocus) artworkCards[0]?.focus();
}

function showPortfolioDetail(artwork) {
  if (!portfolioOverview || !portfolioDetail) return;
  // Artworks without full-size images fall back to their thumbnail.
  const hasFull = artwork.full.length > 0;
  detailImage.src = hasFull ? artwork.full[0].src : artwork.thumb.src;
  detailImage.srcset = hasFull
    ? artwork.full.map((image) => `${image.src} ${image.width}w`).join(", ")
    : "";
  detailImage.alt = artwork.title;
  detailTitle.textContent = `“${artwork.title}”`;
  detailDescription.textContent = artwork.description;
  detailStatus.textContent = artwork.status;
  portfolioOverview.hidden = true;
  portfolioDetail.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
  backToOverview?.focus({ preventScroll: true });
}

function createArtworkCard(artwork, index) {
  const card = document.createElement("button");
  card.className = "artwork-card";
  card.type = "button";

  const image = document.createElement("img");
  image.src = artwork.thumb.src;
  image.width = artwork.thumb.width;
  image.height = artwork.thumb.height;
  image.alt = "";
  image.loading = "lazy";
  image.decoding = "async";

  const label = document.createElement("span");
  label.textContent = artwork.title;

  card.append(image, label);
  card.addEventListener("click", () => {
    history.pushState({ portfolioArtwork: index }, "");
    showPortfolioDetail(artwork);
  });
  return card;
}

function syncPortfolioWithHistory() {
  const index = history.state?.portfolioArtwork;
  if (index === undefined) {
    showPortfolioOverview();
  } else if (artworks) {
    if (Number.isInteger(index) && artworks[index]) {
      showPortfolioDetail(artworks[index]);
    } else {
      console.error("Could not restore portfolio artwork:", index);
      showPortfolioOverview();
    }
  }
}

async function loadPortfolio() {
  const response = await fetch("./assets/portfolio/artworks.json");
  if (!response.ok) throw new Error(`Could not load artworks: ${response.status}`);
  artworks = await response.json();
  artworkCards = artworks.map(createArtworkCard);
  portfolioGrid.replaceChildren(...artworkCards);
  if (history.state?.portfolioArtwork !== undefined) syncPortfolioWithHistory();
}

if (portfolioGrid) {
  window.addEventListener("popstate", syncPortfolioWithHistory);
  loadPortfolio().catch((error) => console.error(error));
}

backToOverview?.addEventListener("click", () => {
  if (history.state?.portfolioArtwork !== undefined) {
    history.back();
  } else {
    showPortfolioOverview();
  }
});
