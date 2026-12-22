(() => {
  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");
  const button = document.getElementById("sendButton");

  if (!form || !status || !button) return;

  function showStatus(message, state) {
    status.textContent = message;
    status.dataset.state = state;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;

    const fields = Object.fromEntries(new FormData(form));
    if (Object.values(fields).some((value) => !value.trim())) {
      showStatus("Please complete all fields.", "error");
      return;
    }

    button.disabled = true;
    showStatus("Sending your message…", "pending");
    const unavailable = "The form is unavailable. Please use the email link below.";

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json().catch(() => null);

      if (response.status === 201 && typeof result?.message === "string") {
        form.reset();
        showStatus(result.message, "success");
      } else {
        showStatus(result?.message || unavailable, "error");
      }
    } catch {
      showStatus(unavailable, "error");
    } finally {
      button.disabled = false;
    }
  });
})();
