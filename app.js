(() => {
  "use strict";
  const vi = document.documentElement.lang === "vi";
  const t = (en, vn) => vi ? vn : en;
  const q = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const menu = q("#nav"), trigger = q(".hamb");
  function toggleMenu(on) {
    trigger.setAttribute("aria-expanded", String(on));
    menu.classList.toggle("isopen", on);
  }
  trigger.addEventListener("click", () => toggleMenu(!menu.classList.contains("isopen")));
  document.addEventListener("click", e => {
    if (!trigger.contains(e.target)) toggleMenu(false);
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("isopen")) {
      toggleMenu(false);
      trigger.focus();
    }
  });
  document.addEventListener("focusin", e => {
    if (!e.target.closest(".top")) toggleMenu(false);
  });
  const sections = all("main > section"), links = all("#nav a");
  const languages = all(".switch a");
  let scheduled = false, active = "";
  function highlight() {
    scheduled = false;
    let id = "overview";
    sections.forEach(s => {
      if (s.getBoundingClientRect().top <= Math.max(110, innerHeight * .25)) id = s.id;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) id = "contact";
    if (id === active) return;
    active = id;
    links.forEach(a => {
      if (a.hash === "#" + (id === "analysis" ? "advisory" : id === "perspective" ? "overview" : id)) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    languages.forEach(a => a.hash = id === "overview" ? "" : "#" + id);
  }
  addEventListener("scroll", () => {
    if (!scheduled) requestAnimationFrame(highlight);
    scheduled = true;
  }, {passive:true});
  addEventListener("resize", () => {
    if (innerWidth > 920) toggleMenu(false);
    highlight();
  });
  const stats = all(".chart-switch button");
  function plot(stat) {
    stats.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.stat === stat)));
    const values = all(".barrow").map(row => {
      const num = Number(row.dataset[stat]);
      row.querySelector(".rowtag b").textContent = "$" + num;
      row.querySelector(".rule div").style.width = num / 350 * 100 + "%";
      return num;
    });
    q("#delta").textContent = Math.abs(values[0] - values[1]) + " USD";
  }
  stats.forEach(button => button.addEventListener("click", () => plot(button.dataset.stat)));
  const normalize = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g,"d").replace(/\s+/g," ").trim();
  const papers = all(".work"), box = q(".search input"), tabs = all(".tabs button"), more = q(".more");
  const index = papers.map(a => normalize(a.dataset.index + " " + a.textContent));
  const limit = 4;
  let filter = "all", expanded = false;
  function showWork() {
    const keywords = normalize(box.value).split(" ");
    let matches = 0;
    papers.forEach((paper,i) => {
      const found = (filter === "all" || paper.dataset.category === filter) && keywords.every(k => index[i].includes(k));
      if (found) matches++;
      paper.hidden = !found || (!expanded && matches > limit);
    });
    const shown = expanded ? matches : Math.min(limit,matches);
    tabs.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.type === filter)));
    more.hidden = matches <= limit;
    more.textContent = expanded ? t("Show fewer","Thu gọn") : t("Show all work","Xem tất cả");
    q(".empty").hidden = matches !== 0;
    q("#count").textContent = t("Showing "+shown+" of "+matches,"Hiển thị "+shown+" trên "+matches);
    highlight();
  }
  tabs.forEach(b => b.addEventListener("click", () => {
    expanded = false;
    filter = b.dataset.type;
    showWork();
  }));
  box.addEventListener("input", () => {expanded = false;showWork()});
  more.addEventListener("click", () => {
    expanded = !expanded;
    showWork();
    if (!expanded) q("#research").scrollIntoView();
  });
  q(".reset").addEventListener("click", () => {
    box.value = "";filter = "all";expanded = false;showWork();box.focus();
  });
  languages.forEach(link => link.addEventListener("click", e => {
    if (link.hasAttribute("aria-current")) {e.preventDefault();return}
    const url = new URL(link.href);
    const open = q(".services details[open]");
    if (open && open.id !== "service-0") url.searchParams.set("service",open.id);
    if (q('[data-stat="median"]').getAttribute("aria-pressed") === "true") url.searchParams.set("stat","median");
    if (filter !== "all") url.searchParams.set("type",filter);
    if (expanded) url.searchParams.set("all","1");
    link.href = url.href;
  }));
  const params = new URLSearchParams(location.search);
  const service = all(".services details").find(el => el.id === params.get("service"));
  if (service) service.open = true;
  if (params.get("stat") === "median") plot("median");
  if (tabs.some(b => b.dataset.type === params.get("type"))) filter = params.get("type");
  expanded = params.get("all") === "1";
  showWork();
  window.addEventListener("pageshow",showWork);
  window.addEventListener("beforeprint",() => papers.forEach(p => p.hidden=false));
  window.addEventListener("afterprint",showWork);
  let timer;
  const copy = q(".copy"), address = q(".email a"), status = q(".copystatus");
  copy.addEventListener("click",async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      copy.classList.add("copied");
      status.textContent = t("Email address copied.","Đã sao chép địa chỉ email.");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = t("Use Copy on the selected address.","Chọn Sao chép để lưu địa chỉ đã bôi đen.");
    }
    timer = setTimeout(() => {copy.classList.remove("copied");status.textContent = ""},3500);
  });
})();
