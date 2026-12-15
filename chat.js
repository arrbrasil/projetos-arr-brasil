(function () {
  "use strict";
  const endpoint = String(window.ARR_CHAT_ENDPOINT || "").replace(/\/$/, "");
  const dialog = document.getElementById("arrChatDialog");
  const openButton = document.getElementById("arrChatOpen");
  const closeButton = document.getElementById("arrChatClose");
  const form = document.getElementById("arrChatForm");
  const input = document.getElementById("arrChatQuestion");
  const sendButton = document.getElementById("arrChatSend");
  const messages = document.getElementById("arrChatMessages");
  const status = document.getElementById("arrChatStatus");
  const projectSelect = document.getElementById("arrChatProject");
  const eligibilityPanel = document.getElementById("arrChatEligibility");
  const chatExperience = document.getElementById("arrChatExperience");
  const adultCheck = document.getElementById("arrChatAdult");
  const purposeCheck = document.getElementById("arrChatPurpose");
  const continueButton = document.getElementById("arrChatContinue");
  const declineButton = document.getElementById("arrChatDecline");
  let eligibilityConfirmed = false;
  try {
    eligibilityConfirmed = sessionStorage.getItem("arrChatEligibility") === "confirmed";
  } catch {}
  let previousInteractionId = "";

  function applyEligibility() {
    eligibilityPanel.hidden = eligibilityConfirmed;
    chatExperience.hidden = !eligibilityConfirmed;
    if (eligibilityConfirmed) checkHealth();
  }

  function updateEligibilityButton() {
    continueButton.disabled = !(adultCheck.checked && purposeCheck.checked);
  }

  function addTextMessage(text, role) {
    const article = document.createElement("article");
    article.className = "arr-chat-message " + role;
    const paragraph = document.createElement("p");
    paragraph.textContent = String(text || "");
    article.appendChild(paragraph);
    messages.appendChild(article);
    messages.scrollTop = messages.scrollHeight;
    return article;
  }

  function addAssistantMessage(payload) {
    const article = addTextMessage(payload.answer || "Não recebi uma resposta.", "assistant");
    const citations = Array.isArray(payload.citations) ? payload.citations : [];
    if (citations.length) {
      const list = document.createElement("ul");
      list.className = "arr-chat-citations";
      citations.forEach(function (citation) {
        const item = document.createElement("li");
        const label = [citation.title, citation.period, citation.page ? "p. " + citation.page : ""].filter(Boolean).join(" · ");
        const safeUrl = /^https:\/\//i.test(String(citation.url || "")) ? String(citation.url) : "";
        if (safeUrl) {
          let href = safeUrl;
          if (citation.page) href += "#page=" + encodeURIComponent(citation.page);
          const link = document.createElement("a");
          link.href = href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = label || "Abrir documento";
          item.appendChild(link);
        } else {
          item.textContent = label || "Documento citado";
        }
        list.appendChild(item);
      });
      article.appendChild(list);
    }
    messages.scrollTop = messages.scrollHeight;
  }

  function setBusy(busy) {
    sendButton.disabled = busy || !endpoint;
    input.disabled = busy || !endpoint;
    sendButton.textContent = busy ? "Consultando…" : "Enviar";
  }

  function populateProjects() {
    if (typeof PROJECTS === "undefined" || !Array.isArray(PROJECTS)) return;
    PROJECTS.slice().sort(function (a, b) {
      return String(a.name || "").localeCompare(String(b.name || ""), "pt-BR");
    }).forEach(function (project) {
      const option = document.createElement("option");
      option.value = String(project.id);
      option.textContent = String(project.id) + " · " + String(project.name || "Projeto");
      projectSelect.appendChild(option);
    });
  }

  async function checkHealth() {
    if (!endpoint) {
      status.textContent = "Chat em preparação: endpoint e acervo ainda não configurados.";
      setBusy(false);
      return;
    }
    try {
      const response = await fetch(endpoint + "/health", { method: "GET", cache: "no-store" });
      const data = await response.json();
      if (response.ok && data.status === "configured") {
        status.textContent = "Acervo conectado · uso gratuito sujeito à cota disponível.";
        setBusy(false);
      } else {
        status.textContent = "Acervo ainda não configurado.";
        setBusy(false);
      }
    } catch {
      status.textContent = "Não consegui conectar ao serviço.";
      setBusy(false);
    }
  }

  openButton.addEventListener("click", function () {
    if (!dialog.open) dialog.showModal();
  });
  closeButton.addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });
  populateProjects();
  applyEligibility();
  adultCheck.addEventListener("change", updateEligibilityButton);
  purposeCheck.addEventListener("change", updateEligibilityButton);
  continueButton.addEventListener("click", function () {
    if (!adultCheck.checked || !purposeCheck.checked) return;
    eligibilityConfirmed = true;
    try { sessionStorage.setItem("arrChatEligibility", "confirmed"); } catch {}
    applyEligibility();
    input.focus();
  });
  declineButton.addEventListener("click", function () { dialog.close(); });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const question = input.value.trim();
    if (!eligibilityConfirmed || !question || !endpoint || sendButton.disabled) return;
    addTextMessage(question, "user");
    input.value = "";
    setBusy(true);
    const pending = addTextMessage("Vou procurar essa informação nos documentos indexados…", "assistant pending");
    try {
      const response = await fetch(endpoint + "/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          question: question,
          projectId: projectSelect.value,
          previousInteractionId: previousInteractionId,
          adultConfirmed: true,
          professionalUseConfirmed: true
        })
      });
      const data = await response.json();
      pending.remove();
      if (!response.ok) {
        addTextMessage(data.message || "O chat está temporariamente indisponível.", "assistant");
        if (response.status === 429 || response.status === 503) status.textContent = "Cota/serviço indisponível; o chat não usará uma opção paga.";
      } else {
        addAssistantMessage(data);
        if (data.interactionId) previousInteractionId = data.interactionId;
      }
    } catch {
      pending.remove();
      addTextMessage("Não consegui conectar ao serviço. Tente novamente mais tarde.", "assistant");
    } finally {
      setBusy(false);
      input.focus();
    }
  });

  document.getElementById("arrChatReset").addEventListener("click", function () {
    previousInteractionId = "";
    messages.replaceChildren();
    addTextMessage("Nova conversa. As respostas devem apontar para os documentos e páginas consultados.", "assistant");
  });
})();
