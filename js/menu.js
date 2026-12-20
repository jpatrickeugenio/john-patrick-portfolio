(() => {
  const menuToggle = document.getElementById("menuToggle");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.querySelector(".sidebar-backdrop");

  if (!menuToggle || !sidebar || !backdrop) return;

  const links = Array.from(sidebar.querySelectorAll(".nav-link"));
  const sections = links.map((link) => document.querySelector(link.hash));
  const breadcrumb = document.getElementById("currentSection");
  let frame = 0;

  function updateLocation() {
    frame = 0;
    const threshold = window.innerHeight * 0.3;
    let index = 0;
    sections.forEach((section, i) => {
      if (section && section.getBoundingClientRect().top <= threshold) index = i;
    });
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      index = links.length - 1;
    }
    links.forEach((link, i) => {
      link.classList.toggle("active", i === index);
      if (i === index) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
    breadcrumb.textContent = links[index].lastChild.textContent.trim();
  }

  function scheduleLocationUpdate() {
    if (!frame) frame = requestAnimationFrame(updateLocation);
  }
  window.addEventListener("scroll", scheduleLocationUpdate, { passive: true });
  window.addEventListener("resize", scheduleLocationUpdate);
  window.addEventListener("load", scheduleLocationUpdate);
  updateLocation();

  function setMenuOpen(isOpen) {
    sidebar.classList.toggle("open", isOpen);
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    backdrop.setAttribute("aria-hidden", String(!isOpen));
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(!sidebar.classList.contains("open"));
  });

  backdrop.addEventListener("click", () => {
    setMenuOpen(false);
  });

  sidebar.querySelectorAll(".nav-link, .brand").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("open")) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760 && sidebar.classList.contains("open")) {
      setMenuOpen(false);
    }
  });
})();
