async function showDesignFilePreview() {
  const download = document.querySelector(".silkway-desktop-file");
  const preview = download?.querySelector(".silkway-file-preview");
  if (!preview) return;

  try {
    const response = await fetch(download.href);
    if (response.ok) preview.textContent = await response.text();
  } catch {
    // The file link remains available if the decorative preview cannot load.
  }
}

showDesignFilePreview();
