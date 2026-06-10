const state = {
  name: "Invitado",
  age: "18-25",
  role: "Estudiante",
  need: "redactar",
  level: 1,
  completed: new Set(["start"])
};

const recommendations = {
  estudiar: {
    tool: "ChatGPT",
    reason: "Sirve para explicar conceptos, crear planes de estudio y practicar preguntas paso a paso."
  },
  redactar: {
    tool: "Claude",
    reason: "Es fuerte para estructurar borradores, mejorar tono y revisar textos largos con claridad."
  },
  crear: {
    tool: "Canva IA",
    reason: "Combina generacion de contenido visual con plantillas faciles para piezas digitales."
  },
  investigar: {
    tool: "Perplexity",
    reason: "Ayuda a explorar informacion con enlaces de referencia para verificar fuentes."
  },
  productividad: {
    tool: "Copilot",
    reason: "Integra asistencia de IA en documentos, hojas de calculo y tareas de oficina."
  }
};

const levelLabels = {
  1: "Principiante",
  2: "Intermedio",
  3: "Avanzado"
};

document.querySelectorAll(".view-tab").forEach((button) => {
  button.addEventListener("click", () => {
    showView(button.dataset.view);
  });
});

document.querySelectorAll("[data-go]").forEach((button) => {
  button.addEventListener("click", () => {
    showView("high");
    showModule(button.dataset.go);
  });
});

document.querySelectorAll(".module-link").forEach((button) => {
  button.addEventListener("click", () => showModule(button.dataset.module));
});

document.querySelectorAll(".segmented, .option-grid").forEach((group) => {
  group.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");
    if (!button) return;
    group.querySelectorAll("button").forEach((item) => item.classList.remove("selected"));
    button.classList.add("selected");
    state[group.dataset.field] = button.dataset.value;
    updateProfile();
  });
});

document.getElementById("loginForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = document.getElementById("nameInput").value.trim();
  state.name = name || "Invitado";
  state.age = document.getElementById("ageInput").value;
  markCompleted("start");
  updateProfile();
});

document.getElementById("diagnosticForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.level = Number(document.getElementById("levelInput").value);
  markCompleted("diagnostic");
  updateRecommendation();
  showModule("recommendation");
});

document.getElementById("levelInput").addEventListener("input", (event) => {
  state.level = Number(event.target.value);
  updateProfile();
});

document.getElementById("improvePrompt").addEventListener("click", () => {
  const input = document.getElementById("promptInput").value.trim();
  const base = input || "Ayudame a aprender una herramienta de inteligencia artificial.";
  document.getElementById("promptResult").textContent =
    `Actua como tutor de IA para una persona ${levelLabels[state.level].toLowerCase()}. ` +
    `Objetivo: ${base} Entrega una explicacion breve, tres pasos practicos, un ejemplo y una recomendacion para verificar la informacion.`;
  markCompleted("promptLab");
});

document.getElementById("chatForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("chatInput");
  const message = input.value.trim();
  if (!message) return;
  addMessage(message, "user-message");
  const response = message.toLowerCase().includes("humano")
    ? "Puedo simular la derivacion a un asesor humano. Un orientador revisaria tu caso y te ayudaria a escoger la ruta."
    : "Para esa duda, revisa tu recomendacion y practica en el laboratorio de prompts. Si compartes tu objetivo, puedo sugerir una instruccion inicial.";
  addMessage(response, "bot-message");
  input.value = "";
  markCompleted("support");
});

document.querySelectorAll(".path-step").forEach((step) => {
  step.addEventListener("click", () => {
    step.classList.toggle("completed");
    markCompleted("route");
  });
});

function showView(viewId) {
  document.querySelectorAll(".prototype-view").forEach((view) => {
    view.classList.toggle("active", view.id === viewId);
  });
  document.querySelectorAll(".view-tab").forEach((tab) => {
    const active = tab.dataset.view === viewId;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}

function showModule(moduleId) {
  document.querySelectorAll(".module-screen").forEach((screen) => {
    screen.classList.toggle("active", screen.id === `module-${moduleId}`);
  });
  document.querySelectorAll(".module-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.module === moduleId);
  });
  markCompleted(moduleId);
}

function markCompleted(moduleId) {
  state.completed.add(moduleId);
  updateProfile();
}

function updateProfile() {
  const meta = `${state.role} · ${levelLabels[state.level]} · ${humanNeed(state.need)}`;
  document.getElementById("profileName").textContent = state.name;
  document.getElementById("profileMeta").textContent = meta;
  document.getElementById("userLevel").textContent = levelLabels[state.level];
  document.getElementById("completedModules").textContent = String(Math.min(state.completed.size, 8));
  const progress = Math.min(Math.round((state.completed.size / 8) * 100), 100);
  document.getElementById("progressText").textContent = `${progress}%`;
  document.getElementById("progressBar").style.width = `${progress}%`;
}

function updateRecommendation() {
  const recommendation = recommendations[state.need] || recommendations.redactar;
  document.getElementById("recommendationTitle").textContent = `Recomendacion para ${humanNeed(state.need).toLowerCase()}`;
  document.getElementById("toolBadge").textContent = recommendation.tool;
  document.getElementById("toolName").textContent = recommendation.tool;
  document.getElementById("toolReason").textContent = recommendation.reason;
  document.getElementById("toolLevel").textContent = levelLabels[state.level];
  document.getElementById("toolNeed").textContent = humanNeed(state.need);
  markCompleted("recommendation");
}

function addMessage(text, className) {
  const chat = document.getElementById("chatWindow");
  const message = document.createElement("p");
  message.className = className;
  message.textContent = text;
  chat.appendChild(message);
  chat.scrollTop = chat.scrollHeight;
}

function humanNeed(need) {
  const labels = {
    estudiar: "Estudiar",
    redactar: "Redactar textos",
    crear: "Crear contenido",
    investigar: "Buscar informacion",
    productividad: "Productividad"
  };
  return labels[need] || "Redactar textos";
}

document.querySelector('[data-field="role"] [data-value="Estudiante"]').classList.add("selected");
document.querySelector('[data-field="need"] [data-value="redactar"]').classList.add("selected");
updateProfile();
updateRecommendation();
