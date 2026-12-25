const root = document.querySelector("#root");
let mobileDashboard;
let underlay;

// The exported mobile frames omit the dashboard when the sheet is open.
// Keep the dashboard visible behind the sheet while it slides over the page.
function syncMobileDashboard() {
  const preview = root.querySelector('main[data-viewport="mobile"] .prototype-scale');
  const dashboard = preview?.querySelector('.artboard-content > [data-layer="Frame 1000001209"]');
  if (dashboard) mobileDashboard = dashboard;

  if (!preview || !preview.querySelector(".assistant-panel")) {
    underlay?.remove();
    underlay = undefined;
    return;
  }

  if (!mobileDashboard || underlay?.parentElement === preview) return;
  underlay = document.createElement("div");
  underlay.className = "adaptive-dashboard-underlay";
  underlay.inert = true;
  underlay.setAttribute("aria-hidden", "true");
  underlay.append(mobileDashboard.cloneNode(true));
  preview.append(underlay);
}

new MutationObserver(syncMobileDashboard).observe(root, { childList: true, subtree: true });
syncMobileDashboard();
