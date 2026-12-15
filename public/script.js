const chat = document.getElementById("chat");
const input = document.getElementById("input");
const button = document.getElementById("send");
const emptyState = document.getElementById("empty-state");
const promptChips = document.querySelectorAll(".prompt-chip");

// One id per page load = one chat. Refreshing the page starts a new chat.
const sessionId = crypto.randomUUID();

function hideEmptyState() {
  if (emptyState && !emptyState.classList.contains("is-hidden")) {
    emptyState.classList.add("is-hidden");
  }
}

function addMessage(text, who) {
  hideEmptyState();

  const row = document.createElement("div");
  row.className = "msg-row " + who;

  if (who === "bot") {
    const avatar = document.createElement("div");
    avatar.className = "msg-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = "AI";
    row.appendChild(avatar);
  }

  const div = document.createElement("div");
  div.className = "msg " + who;
  div.textContent = text;
  row.appendChild(div);

  chat.appendChild(row);
  chat.scrollTop = chat.scrollHeight;
  return div;
}

async function send() {
  const message = input.value.trim();
  if (!message || button.disabled) return;

  addMessage(message, "user");
  input.value = "";
  button.disabled = true;

  const reply = addMessage("Thinking...", "bot");
  reply.classList.add("is-thinking");

  try {
    const response = await fetch("/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: message, session_id: sessionId })
    });
    if (!response.ok) throw new Error("Server error " + response.status);
    const data = await response.json();
    reply.classList.remove("is-thinking");
    reply.textContent = data.answer;
  } catch (error) {
    reply.classList.remove("is-thinking");
    reply.classList.add("is-error");
    reply.textContent = "Error: " + error.message;
  }

  chat.scrollTop = chat.scrollHeight;
  button.disabled = false;
  input.focus();
}

button.addEventListener("click", send);
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") send();
});

promptChips.forEach((chip) => {
  chip.addEventListener("click", () => {
    const prompt = chip.getAttribute("data-prompt");
    if (!prompt || button.disabled) return;
    input.value = prompt;
    send();
  });
});
