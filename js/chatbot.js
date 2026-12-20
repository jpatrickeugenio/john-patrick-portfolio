(() => {
  const guide = document.getElementById("chatbot");
  if (!guide) return;

  const toggle = guide.querySelector("#chatbotToggle");
  const panel = guide.querySelector("#chatbotPanel");
  const title = guide.querySelector("#guideTitle");
  const form = guide.querySelector("#chatbotForm");
  const input = guide.querySelector("#chatbotInput");
  const answer = guide.querySelector("#guideAnswer");
  const buttons = guide.querySelectorAll("[data-topic]");

  const topics = {
    contact: {
      match: /\b(contact|e-?mail|hire|reach|message)\b/i,
      text: "You can send John a message through the contact form.",
      link: "Open contact form",
    },
    github: {
      match: /\b(github|repos?|repositories|repository)\b/i,
      text: "John shares his coding activity on GitHub as jpatrickeugenio.",
      link: "View GitHub activity",
    },
    projects: {
      match: /\b(projects?|work|built|build|code|calculator|analy[sz]er)\b/i,
      text: "John’s C++ projects include a grade analyzer, a bank account simulator, and a calculator. Each has code and sample output.",
      link: "Explore projects",
    },
    skills: {
      match: /\b(skills?|learn(?:ing)?|languages?|technolog(?:y|ies)|html|css|javascript|git)\b|c\+\+/i,
      text: "John practices C++, HTML, CSS, JavaScript, and Git. C++ is his main programming focus.",
      link: "Explore skills",
    },
    goals: {
      match: /\b(goals?|roadmap|future|career|dreams?)\b/i,
      text: "John wants to build full-stack applications and pursue a career in software development or data analysis.",
      link: "View roadmap",
    },
    gallery: {
      match: /\b(gallery|photos?|pictures?|workshop)\b/i,
      text: "The gallery includes a Unity exercise and a group photo from a game development workshop.",
      link: "See workshop photos",
    },
    about: {
      match: /\b(john|patrick|about|profile|student|stud(?:y|ies)|school|university|yourself)\b/i,
      text: "John Patrick Eugenio studies Information Systems at Zamboanga Peninsula Polytechnic State University.",
      link: "Read about John",
    },
  };

  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    (open ? title : toggle).focus();
  }

  function showAnswer(topic, fallback) {
    const entry = topics[topic];
    const paragraph = document.createElement("p");
    paragraph.textContent = entry ? entry.text : fallback;
    answer.replaceChildren(paragraph);
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.topic === topic));
    });
    if (entry) {
      const link = document.createElement("a");
      link.href = "#" + topic;
      link.textContent = entry.link;
      link.addEventListener("click", () => {
        const section = document.getElementById(topic);
        setOpen(false);
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
      });
      answer.append(link);
    }
  }

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  guide.querySelector("#chatbotClose").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
  buttons.forEach((button) => {
    button.setAttribute("aria-pressed", "false");
    button.addEventListener("click", () => showAnswer(button.dataset.topic));
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question) {
      input.focus();
      return;
    }
    const topic = Object.keys(topics).find((key) => topics[key].match.test(question));
    const greeting = /^(hi|hello|hey|help)[!.?\s]*$/i.test(question);
    showAnswer(topic, greeting
      ? "Hi! Pick a topic above, or ask about John’s background, goals, GitHub, or gallery."
      : "Try a portfolio question like “What has John built?” or choose a topic above.");
    input.value = "";
  });
})();
