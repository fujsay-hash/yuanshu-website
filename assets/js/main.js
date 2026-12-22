(() => {
  const root = document.documentElement;
  const body = document.body;
  root.classList.add("js");

  const header = document.querySelector("#site-header");
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileMenu = document.querySelector("#mobile-menu");

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  };

  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const closeMenu = () => {
    body.classList.remove("menu-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "打开导航菜单");
  };

  menuToggle?.addEventListener("click", () => {
    const isOpen = body.classList.toggle("menu-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "关闭导航菜单" : "打开导航菜单");
  });

  mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900) closeMenu();
  });

  // Reveal sections as they enter the viewport.
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -45px" }
    );
    revealItems.forEach((item, index) => {
      item.style.transitionDelay = `${Math.min(index % 3, 2) * 70}ms`;
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // Real product interface gallery.
  const shotTabs = [...document.querySelectorAll("[data-shot-tab]")];
  const shotPanels = [...document.querySelectorAll("[data-shot-panel]")];
  const shotCaption = document.querySelector("#shot-caption");
  const shotCaptions = [
    "库存管理 · 库存状态与可用面积",
    "历史订单 · 出库记录与订单详情",
  ];
  let activeShot = 0;

  const showShot = (index, moveFocus = false) => {
    if (!shotTabs.length) return;
    activeShot = (index + shotTabs.length) % shotTabs.length;

    shotTabs.forEach((tab, tabIndex) => {
      const active = tabIndex === activeShot;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    shotPanels.forEach((panel, panelIndex) => {
      const active = panelIndex === activeShot;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    if (shotCaption) shotCaption.textContent = shotCaptions[activeShot];
    if (moveFocus) shotTabs[activeShot]?.focus();
  };

  shotTabs.forEach((tab) => {
    tab.addEventListener("click", () => showShot(Number(tab.dataset.shotTab)));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight" || event.key === "ArrowDown") {
        event.preventDefault();
        showShot(activeShot + 1, true);
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
        event.preventDefault();
        showShot(activeShot - 1, true);
      }
      if (event.key === "Home") {
        event.preventDefault();
        showShot(0, true);
      }
      if (event.key === "End") {
        event.preventDefault();
        showShot(shotTabs.length - 1, true);
      }
    });
  });

  // Interactive business-flow walkthrough.
  const flowTabs = [...document.querySelectorAll("[data-flow-tab]")];
  const flowPanels = [...document.querySelectorAll("[data-flow-panel]")];
  const flowProgress = document.querySelector("#flow-progress-label");
  const nextFlowButton = document.querySelector("#next-flow-step");
  let activeFlow = 0;

  const showFlowStep = (index, moveFocus = false) => {
    if (!flowTabs.length) return;
    activeFlow = (index + flowTabs.length) % flowTabs.length;

    flowTabs.forEach((tab, tabIndex) => {
      const active = tabIndex === activeFlow;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });

    flowPanels.forEach((panel, panelIndex) => {
      const active = panelIndex === activeFlow;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    if (flowProgress) {
      flowProgress.textContent = `${String(activeFlow + 1).padStart(2, "0")} / ${String(flowTabs.length).padStart(2, "0")}`;
    }

    if (moveFocus) flowTabs[activeFlow]?.focus();
  };

  flowTabs.forEach((tab) => {
    tab.addEventListener("click", () => showFlowStep(Number(tab.dataset.flowTab)));
    tab.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        showFlowStep(activeFlow + 1, true);
      }
      if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        showFlowStep(activeFlow - 1, true);
      }
      if (event.key === "Home") {
        event.preventDefault();
        showFlowStep(0, true);
      }
      if (event.key === "End") {
        event.preventDefault();
        showFlowStep(flowTabs.length - 1, true);
      }
    });
  });

  nextFlowButton?.addEventListener("click", () => showFlowStep(activeFlow + 1));

  // WeChat booking QR: click to enlarge, with native dialog accessibility.
  const qrDialog = document.querySelector("#qr-dialog");
  const qrOpenButtons = [...document.querySelectorAll("[data-qr-open]")];
  const qrCloseButton = document.querySelector("[data-qr-close]");

  qrOpenButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (!qrDialog || typeof qrDialog.showModal !== "function") return;
      body.classList.add("qr-open");
      qrDialog.showModal();
    });
  });

  qrCloseButton?.addEventListener("click", () => qrDialog?.close());
  qrDialog?.addEventListener("click", (event) => {
    if (event.target === qrDialog) qrDialog.close();
  });
  qrDialog?.addEventListener("close", () => body.classList.remove("qr-open"));
})();
