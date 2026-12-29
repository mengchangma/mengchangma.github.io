"use strict";

// The two permanent links also work without JavaScript or access to the API.
async function showReleaseDetails() {
  // The repository ID stays the same when the owner or name changes.
  const response = await fetch("https://api.github.com/repositories/1514999329/releases/latest", {
    credentials: "omit",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(6000)
  });
  if (!response.ok) throw new Error("Release metadata unavailable");
  const release = await response.json();
  if (release.draft !== false || release.prerelease !== false ||
      typeof release.tag_name !== "string" || !Array.isArray(release.assets)) return;
  document.getElementById("version").textContent = release.tag_name;

  for (const article of document.querySelectorAll("article")) {
    const caption = article.querySelector(".file span");
    const file = release.assets.find(asset =>
      asset.name === caption.textContent && asset.state === "uploaded");
    if (!file) {
      caption.textContent = "此版本缺少该安装包，请查看全部版本。";
      article.querySelector(".actions").hidden = true;
      continue;
    }
    if (Number.isSafeInteger(file.size) && file.size > 0) {
      caption.textContent += " · " + (file.size / 1048576).toFixed(2) + " MiB";
    }
    if (typeof file.digest === "string" && /^sha256:[a-f0-9]{64}$/i.test(file.digest)) {
      const details = document.createElement("details");
      const label = document.createElement("summary");
      const hash = document.createElement("code");
      label.textContent = "查看 SHA-256";
      hash.textContent = file.digest.slice(7);
      details.append(label, hash);
      article.append(details);
    }
  }
}

showReleaseDetails().catch(() => {
  document.getElementById("status").textContent =
    "暂时无法读取版本信息，仍可使用下方固定链接。";
});
