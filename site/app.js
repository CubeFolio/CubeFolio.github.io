(() => {
  const searchInput = document.getElementById("roster-search");
  const clearBtn = document.getElementById("search-clear");
  const resetBtn = document.getElementById("empty-reset");
  const emptyState = document.getElementById("empty-state");
  const emptyQueryText = document.getElementById("empty-query-text");
  const resultCounter = document.getElementById("result-counter");
  const alphaButtons = Array.from(document.querySelectorAll(".alpha-btn"));
  const groups = Array.from(document.querySelectorAll(".letter-group"));
  const rows = Array.from(document.querySelectorAll(".roster-row"));
  const totalCount = rows.length;

  let activeLetter = "ALL";
  let query = "";

  function syncUrl() {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (activeLetter !== "ALL") params.set("letter", activeLetter);
    const qs = params.toString();
    const next = qs ? `${location.pathname}?${qs}` : location.pathname;
    try {
      history.replaceState(null, "", next);
    } catch {}
  }

  function applyFilter() {
    const q = query.trim().toLowerCase();
    let visibleTotal = 0;

    for (const group of groups) {
      const letter = group.dataset.letter || "";
      const letterMatch = activeLetter === "ALL" || activeLetter === letter;
      let groupVisible = 0;
      const groupRows = group.querySelectorAll(".roster-row");
      for (const row of groupRows) {
        const hay = row.dataset.search || "";
        const show = letterMatch && (!q || hay.includes(q));
        row.hidden = !show;
        if (show) {
          groupVisible += 1;
          visibleTotal += 1;
        }
      }
      group.hidden = groupVisible === 0;
      const countEl = group.querySelector(".group-count");
      if (countEl) {
        countEl.textContent = `${groupVisible} 人`;
      }
    }

    if (clearBtn) clearBtn.hidden = !q;
    if (resultCounter) {
      resultCounter.textContent =
        visibleTotal === totalCount
          ? `共 ${totalCount} 人`
          : `显示 ${visibleTotal} / ${totalCount} 人`;
    }
    if (emptyState) {
      emptyState.hidden = visibleTotal > 0;
      if (emptyQueryText && visibleTotal === 0) {
        const parts = [];
        if (activeLetter !== "ALL") parts.push(`首字母 ${activeLetter}`);
        if (q) parts.push(`关键词「${query.trim()}」`);
        emptyQueryText.textContent = `未找到匹配 ${parts.join(" 且 ")} 的选手档案。`;
      }
    }

    for (const btn of alphaButtons) {
      const val = btn.dataset.letter || "ALL";
      btn.setAttribute("aria-pressed", val === activeLetter ? "true" : "false");
    }

    syncUrl();
  }

  // Restore filter state from URL
  const initParams = new URLSearchParams(location.search);
  const initQ = initParams.get("q");
  const initL = (initParams.get("letter") || "").toUpperCase();
  if (initQ && searchInput) {
    query = initQ;
    searchInput.value = initQ;
  }
  if (initL && alphaButtons.some((b) => b.dataset.letter === initL)) {
    activeLetter = initL;
  }
  applyFilter();

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      query = searchInput.value;
      applyFilter();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      query = "";
      if (searchInput) {
        searchInput.value = "";
        searchInput.focus();
      }
      applyFilter();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      query = "";
      activeLetter = "ALL";
      if (searchInput) searchInput.value = "";
      applyFilter();
    });
  }

  for (const btn of alphaButtons) {
    btn.addEventListener("click", () => {
      const chosen = btn.dataset.letter || "ALL";
      activeLetter = activeLetter === chosen && chosen !== "ALL" ? "ALL" : chosen;
      applyFilter();
      if (activeLetter !== "ALL") {
        const target = document.getElementById(`group-${activeLetter}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  document.addEventListener("click", async (ev) => {
    const btn = ev.target.closest(".action-copy");
    if (!btn) return;
    const url = btn.dataset.url || "";
    if (!url) return;
    const original = btn.dataset.label || "复制链接";
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        ok = true;
      }
    } catch {}
    if (!ok) {
      try {
        const ta = document.createElement("textarea");
        ta.value = url;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        document.body.removeChild(ta);
      } catch {}
    }
    btn.dataset.state = ok ? "copied" : "error";
    btn.textContent = ok ? "已复制" : "复制失败";
    setTimeout(() => {
      btn.dataset.state = "";
      btn.textContent = original;
    }, 1600);
  });
})();
