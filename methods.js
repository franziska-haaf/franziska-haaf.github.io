const portfolioOverview = document.querySelector(".portfolio-overview");
const portfolioDetail = document.querySelector(".portfolio-detail");
const artworkCards = [...document.querySelectorAll(".artwork-card")];
const backToOverview = document.querySelector(".back-to-overview");

function showPortfolioOverview(moveFocus = true) {
  if (!portfolioOverview || !portfolioDetail) return;
  portfolioOverview.hidden = false;
  portfolioDetail.hidden = true;
  if (moveFocus) artworkCards[0]?.focus();
}

function showPortfolioDetail() {
  if (!portfolioOverview || !portfolioDetail) return;
  portfolioOverview.hidden = true;
  portfolioDetail.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
  backToOverview?.focus({ preventScroll: true });
}

artworkCards.forEach((card) => {
  card.addEventListener("click", showPortfolioDetail);
});

backToOverview?.addEventListener("click", () => showPortfolioOverview());
