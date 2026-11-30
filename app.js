(function () {
  const map = window.TOOLSHELF_AFFILIATES || {};

  function extractA8(html) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const anchor = doc.querySelector('a[href*="a8.net"], a[href*="px.a8.net"]');
    const pixel = doc.querySelector('img[src*="a8.net"]');
    if (!anchor) return null;
    const href = anchor.getAttribute("href") || "";
    if (!/^https:\/\/(px\.)?a8\.net\//i.test(href) && !/^https:\/\/px\.a8\.net\//i.test(href)) {
      // allow standard A8 redirect hosts only
      try {
        const u = new URL(href);
        if (!/(^|\.)a8\.net$/i.test(u.hostname)) return null;
      } catch (_) {
        return null;
      }
    }
    return {
      href,
      label: (anchor.textContent || "").trim() || null,
      pixel: pixel ? pixel.getAttribute("src") : null,
    };
  }

  function markReady(slot, parsed, fallbackLabel) {
    slot.innerHTML = "";
    const a = document.createElement("a");
    a.className = "btn btn-solid";
    a.href = parsed.href;
    a.rel = "nofollow sponsored noopener";
    a.target = "_blank";
    a.textContent = parsed.label || fallbackLabel || "公式サイトを見る";
    slot.appendChild(a);
    if (parsed.pixel) {
      const img = document.createElement("img");
      img.src = parsed.pixel;
      img.width = 1;
      img.height = 1;
      img.alt = "";
      img.style.position = "absolute";
      img.style.opacity = "0";
      slot.appendChild(img);
    }
  }

  function markPending(slot, label) {
    slot.textContent = "";
    const btn = document.createElement("span");
    btn.className = "btn btn-muted";
    btn.textContent = (label || "公式サイトを見る") + "（リンク準備中）";
    slot.appendChild(btn);
  }

  document.querySelectorAll("[data-aff]").forEach((slot) => {
    const key = slot.getAttribute("data-aff");
    const label = slot.getAttribute("data-label") || "公式サイトを見る";
    const html = (map[key] || "").trim();
    if (!html) {
      markPending(slot, label);
      return;
    }
    const parsed = extractA8(html);
    if (!parsed) {
      markPending(slot, label);
      return;
    }
    markReady(slot, parsed, label);
  });
})();
