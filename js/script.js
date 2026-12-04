/* ============================================================
   Muzammil Faisal — Cybersecurity Portfolio
   Vanilla JavaScript. No dependencies, no backend, no eval.
   ============================================================ */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");
  document.documentElement.classList.add("js");

  var prefersReducedMotion = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("footerYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- Safe external links ---------- */
  document.querySelectorAll('a[target="_blank"]').forEach(function (link) {
    var rel = (link.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (rel.indexOf("noopener") === -1) rel.push("noopener");
    if (rel.indexOf("noreferrer") === -1) rel.push("noreferrer");
    link.setAttribute("rel", rel.join(" "));
  });

  /* ---------- Header, progress bar and active navigation ---------- */
  var header = document.getElementById("siteHeader");
  var progressBar = document.getElementById("scrollProgress");
  var floatingTop = document.getElementById("floatingTop");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sectionIds = ["home", "about", "skills", "projects", "research", "education", "contact"];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var scrollQueued = false;

  function updateActiveNav() {
    if (!sections.length) return;

    var marker = window.scrollY + (header ? header.offsetHeight : 76) + 140;
    var currentId = sections[0].id;

    sections.forEach(function (section) {
      if (section.offsetTop <= marker) {
        currentId = section.id;
      }
    });

    var doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= (doc.scrollHeight || 1) - 6) {
      currentId = sections[sections.length - 1].id;
    }

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("is-active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  function onScroll() {
    var scrollTop = window.scrollY || window.pageYOffset || 0;

    if (header) {
      header.classList.toggle("is-scrolled", scrollTop > 12);
    }

    if (floatingTop) {
      floatingTop.classList.toggle("is-visible", scrollTop > 560);
    }

    if (progressBar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(scrollTop / max, 1) : 0;
      progressBar.style.width = (ratio * 100).toFixed(2) + "%";
    }

    updateActiveNav();
    scrollQueued = false;
  }

  function requestScrollUpdate() {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(onScroll);
    }
  }

  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var navToggle = document.getElementById("navToggle");
  var mobileMenu = document.getElementById("mobileMenu");

  function menuIsOpen() {
    return !!(mobileMenu && !mobileMenu.hidden);
  }

  function openMenu() {
    if (!mobileMenu || !navToggle) return;
    mobileMenu.hidden = false;
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", "Close navigation menu");
    document.body.classList.add("menu-open");
  }

  function closeMenu(returnFocus) {
    if (!mobileMenu || !navToggle || mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
    document.body.classList.remove("menu-open");
    if (returnFocus) navToggle.focus();
  }

  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      if (menuIsOpen()) {
        closeMenu(false);
      } else {
        openMenu();
      }
    });

    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        closeMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuIsOpen()) {
        closeMenu(true);
      }
    });

    document.addEventListener("click", function (event) {
      if (!menuIsOpen()) return;
      var target = event.target;
      if (!mobileMenu.contains(target) && !navToggle.contains(target)) {
        closeMenu(false);
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) closeMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach(function (item) {
      var delay = item.getAttribute("data-delay");
      if (delay) {
        item.style.transitionDelay = Math.min(parseInt(delay, 10) || 0, 500) + "ms";
      }
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Reduced motion: remove SMIL loops ---------- */
  if (prefersReducedMotion.matches) {
    document.querySelectorAll("animate").forEach(function (node) {
      node.remove();
    });
  }

  /* ---------- Project filtering ---------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter-btn"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var filterStatus = document.getElementById("filterStatus");
  var filterLabels = {
    all: "projects",
    network: "network projects",
    web: "web & AI projects",
    tooling: "tooling projects"
  };

  function applyFilter(filter) {
    var visible = 0;

    projectCards.forEach(function (card) {
      var categories = (card.getAttribute("data-category") || "").split(/\s+/);
      var show = filter === "all" || categories.indexOf(filter) !== -1;
      card.classList.remove("is-entering");
      card.hidden = !show;
      if (show) {
        visible += 1;
        // Restart a small entrance animation when cards reappear.
        void card.offsetWidth;
        card.classList.add("is-entering");
      }
    });

    filterButtons.forEach(function (button) {
      var active = button.getAttribute("data-filter") === filter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (filterStatus) {
      if (visible === 0) {
        filterStatus.textContent = "No projects in this category yet";
      } else {
        var noun = filterLabels[filter] || "projects";
        filterStatus.textContent = "Showing " + visible + " of " + projectCards.length + " " + noun;
      }
    }
  }

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        var filter = button.getAttribute("data-filter") || "all";
        applyFilter(filter);
      });
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById("toast");
  var toastTimer = null;
  var toastHideTimer = null;

  function showToast(message) {
    if (!toast) return;
    window.clearTimeout(toastTimer);
    window.clearTimeout(toastHideTimer);
    toast.textContent = message;
    toast.hidden = false;
    window.requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
      toastHideTimer = window.setTimeout(function () {
        toast.hidden = true;
      }, 320);
    }, 2800);
  }

  /* ---------- Copy email ---------- */
  var copyButton = document.getElementById("copyEmailBtn");

  function fallbackCopy(value) {
    var field = document.createElement("textarea");
    field.value = value;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.left = "-9999px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    field.setSelectionRange(0, value.length);
    var succeeded = false;
    try {
      succeeded = document.execCommand("copy");
    } catch (error) {
      succeeded = false;
    }
    document.body.removeChild(field);
    return succeeded;
  }

  if (copyButton) {
    copyButton.addEventListener("click", function () {
      var email = copyButton.getAttribute("data-copy-email") || "";
      if (!email) return;

      function handleResult(ok) {
        if (ok) {
          showToast("Email address copied to clipboard.");
        } else {
          showToast("Copy unavailable — please select the address manually.");
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).then(
          function () { handleResult(true); },
          function () { handleResult(fallbackCopy(email)); }
        );
      } else {
        handleResult(fallbackCopy(email));
      }
    });
  }

  /* ---------- Disclosure policy dialog ---------- */
  var disclosureDialog = document.getElementById("disclosureDialog");
  var openPolicyBtn = document.getElementById("openDisclosurePolicy");
  var closePolicyBtn = document.getElementById("closeDisclosurePolicy");
  var dismissPolicyBtn = document.getElementById("dismissDisclosurePolicy");

  function openPolicy() {
    if (!disclosureDialog) return;
    if (typeof disclosureDialog.showModal === "function") {
      disclosureDialog.showModal();
    } else {
      disclosureDialog.setAttribute("open", "");
    }
  }

  function closePolicy() {
    if (!disclosureDialog) return;
    if (typeof disclosureDialog.close === "function") {
      disclosureDialog.close();
    } else {
      disclosureDialog.removeAttribute("open");
      if (openPolicyBtn) openPolicyBtn.focus();
    }
  }

  if (openPolicyBtn && disclosureDialog) {
    openPolicyBtn.addEventListener("click", openPolicy);
  }
  if (closePolicyBtn) {
    closePolicyBtn.addEventListener("click", closePolicy);
  }
  if (dismissPolicyBtn) {
    dismissPolicyBtn.addEventListener("click", closePolicy);
  }
  if (disclosureDialog) {
    disclosureDialog.addEventListener("click", function (event) {
      if (event.target === disclosureDialog) {
        closePolicy();
      }
    });
    disclosureDialog.addEventListener("cancel", function (event) {
      event.preventDefault();
      closePolicy();
    });
  }

  /* ---------- Smooth in-page scrolling with sticky-header offset ---------- */
  var hashLinks = Array.prototype.slice.call(document.querySelectorAll('a[href^="#"]'));

  // If the page is opened with a deep link, offset the landing position below the sticky header.
  if (window.location.hash && window.location.hash.length > 1) {
    var initialTarget = document.getElementById(window.location.hash.slice(1));
    if (initialTarget) {
      window.setTimeout(function () {
        var initialOffset = header ? header.offsetHeight : 0;
        var initialTop = initialTarget.getBoundingClientRect().top + window.scrollY - initialOffset - 12;
        window.scrollTo({
          top: Math.max(initialTop, 0),
          behavior: "auto"
        });
        updateActiveNav();
      }, 60);
    }
  }

  hashLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href");
      if (!href || href.length < 2) return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;

      event.preventDefault();
      var headerOffset = header ? header.offsetHeight : 0;
      var targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset - 12;

      window.scrollTo({
        top: Math.max(targetTop, 0),
        behavior: prefersReducedMotion.matches ? "auto" : "smooth"
      });

      if (history.replaceState) {
        try {
          history.replaceState(null, "", href);
        } catch (error) {
          // Some browsers restrict history updates on file:// URLs. Scrolling still works.
        }
      }

      // Move focus for keyboard and screen-reader users without jumping again.
      var focusTarget = target;
      if (!focusTarget.hasAttribute("tabindex")) {
        focusTarget.setAttribute("tabindex", "-1");
      }
      focusTarget.focus({ preventScroll: true });
    });
  });
})();

/* ---------- Case study modals ---------- */
(function () {
  var dialogs = document.querySelectorAll('dialog.case-dialog');
  if (!dialogs.length || typeof HTMLDialogElement === 'undefined') return;
  var root = document.documentElement, prevOverflow = '', lastTrigger = null;

  function openDialog(d, trigger) {
    if (typeof d.showModal !== 'function') return;
    lastTrigger = trigger || null;
    prevOverflow = root.style.overflow;
    root.style.overflow = 'hidden';
    d.showModal();
    var body = d.querySelector('.dialog-body');
    if (body) body.scrollTop = 0;
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-case-open]'), function (btn) {
    btn.addEventListener('click', function () {
      var d = document.getElementById(btn.getAttribute('data-case-open'));
      if (d) openDialog(d, btn);
    });
  });

  Array.prototype.forEach.call(dialogs, function (d) {
    Array.prototype.forEach.call(d.querySelectorAll('[data-case-close]'), function (b) {
      b.addEventListener('click', function () { d.close(); });
    });
    d.addEventListener('click', function (e) {
      if (e.target !== d) return;
      var r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    d.addEventListener('close', function () {
      root.style.overflow = prevOverflow;
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    });
  });
})();

/* ---------- Animated background: particle network + scroll parallax ---------- */
(function () {
  "use strict";
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  /* Scroll position -> CSS variable (drives orb / hero parallax in style.css) */
  var ticking = false;
  function pushScroll() {
    root.style.setProperty("--sy", String(Math.round(window.scrollY || window.pageYOffset || 0)));
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(pushScroll); }
  }, { passive: true });
  pushScroll();

  /* Particle network canvas */
  var host = document.querySelector(".site-background");
  if (!host || !window.requestAnimationFrame) return;
  var canvas = document.createElement("canvas");
  canvas.className = "bg-canvas";
  canvas.setAttribute("aria-hidden", "true");
  host.appendChild(canvas);
  var ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;

  var W = 0, H = 0, dpr = 1, pts = [], running = true, last = 0, LINK = 140;

  function build() {
    var cap = W < 700 ? 28 : 64;
    var target = Math.round(Math.min(cap, Math.max(20, (W * H) / 24000)));
    while (pts.length < target) {
      pts.push({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
        z: 0.35 + Math.random() * 0.65, r: 0.8 + Math.random() * 1.3
      });
    }
    if (pts.length > target) pts.length = target;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = window.innerWidth; H = window.innerHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    LINK = W < 700 ? 110 : 140;
    build();
  }

  function frame(t) {
    if (!running) return;
    window.requestAnimationFrame(frame);
    if (t - last < 30) return;   /* ~30fps is plenty for slow drifting dots */
    var dt = Math.min((t - last) || 33, 66) / 16.67; last = t;
    var sy = window.scrollY || 0, i, j, p, q, dx, dy, d, a;
    ctx.clearRect(0, 0, W, H);

    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -10) p.x = W + 10; else if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10; else if (p.y > H + 10) p.y = -10;
      /* parallax: nearer (higher z) particles shift more as the page scrolls */
      p.dy = (((p.y - sy * 0.08 * p.z) % H) + H) % H;
    }

    ctx.lineWidth = 1;
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      for (j = i + 1; j < pts.length; j++) {
        q = pts[j]; dx = p.x - q.x; dy = p.dy - q.dy;
        if (dx > LINK || dx < -LINK || dy > LINK || dy < -LINK) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK) {
          a = (1 - d / LINK) * 0.16;
          ctx.strokeStyle = "rgba(56,189,248," + a.toFixed(3) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.dy); ctx.lineTo(q.x, q.dy); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(46,230,168,0.55)";
    for (i = 0; i < pts.length; i++) {
      p = pts[i];
      ctx.beginPath(); ctx.arc(p.x, p.dy, p.r, 0, 6.2832); ctx.fill();
    }
  }

  function start() { if (!running) { running = true; last = performance.now(); window.requestAnimationFrame(frame); } }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { running = false; } else { start(); }
  });
  var resizeTimer = null;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(resize, 150);
  });

  resize();
  window.requestAnimationFrame(frame);
})();
