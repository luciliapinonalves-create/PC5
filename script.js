
const STORAGE_KEYS = {
  auth: "nc5_auth",
  clients: "nc5_clients",
  tasks: "nc5_tasks",
  pendings: "nc5_pendings",
  documents: "nc5_documents",
  knowledge: "nc5_knowledge"
};

const DEMO_USER = {
  email: "admin@nucleocontabil.com",
  password: "123456"
};

const pageMeta = {
  dashboard: { title: "Dashboard", subtitle: "Resumo operacional em tempo real do escritório" },
  clients: { title: "Clientes", subtitle: "Cadastro, filtro e edição de clientes" },
  tasks: { title: "Tarefas", subtitle: "Fluxo operacional com status, filtros e edição" },
  pending: { title: "Pendências", subtitle: "Controle do que está travando o escritório" },
  documents: { title: "Documentos", subtitle: "Cadastro e acompanhamento documental" },
  knowledge: { title: "Biblioteca", subtitle: "Memória operacional e procedimentos internos" },
  copilot: { title: "Copiloto IA", subtitle: "Assistente interno simulado" }
};

function id() {
  return Math.random().toString(36).slice(2, 10);
}

let clients = JSON.parse(localStorage.getItem(STORAGE_KEYS.clients)) || [];
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks)) || [];
let pendings = JSON.parse(localStorage.getItem(STORAGE_KEYS.pendings)) || [];
let documentsList = JSON.parse(localStorage.getItem(STORAGE_KEYS.documents)) || [];
let knowledge = JSON.parse(localStorage.getItem(STORAGE_KEYS.knowledge)) || [];

function saveAll() {
  localStorage.setItem(STORAGE_KEYS.clients, JSON.stringify(clients));
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  localStorage.setItem(STORAGE_KEYS.pendings, JSON.stringify(pendings));
  localStorage.setItem(STORAGE_KEYS.documents, JSON.stringify(documentsList));
  localStorage.setItem(STORAGE_KEYS.knowledge, JSON.stringify(knowledge));
}

function seedData() {
  clients = [
    { id: id(), name: "Alpha Medical", regime: "Simples Nacional", owner: "Marina", risk: "Alto" },
    { id: id(), name: "Solar Engenharia", regime: "Lucro Presumido", owner: "Paulo", risk: "Médio" },
    { id: id(), name: "Vértice Digital", regime: "Simples Nacional", owner: "Ana", risk: "Baixo" }
  ];
  tasks = [
    { id: id(), title: "Conferir notas fiscais", clientId: clients[0].id, owner: "Marina", priority: "Alta", status: "Nova" },
    { id: id(), title: "Fechamento contábil", clientId: clients[1].id, owner: "Paulo", priority: "Média", status: "Em andamento" },
    { id: id(), title: "Revisar folha", clientId: clients[2].id, owner: "Ana", priority: "Alta", status: "Em revisão" }
  ];
  pendings = [
    { id: id(), description: "Extrato bancário não enviado", clientId: clients[0].id, level: "Crítico", status: "Aberta" },
    { id: id(), description: "Contrato social incompleto", clientId: clients[1].id, level: "Atenção", status: "Aberta" }
  ];
  documentsList = [
    { id: id(), name: "extrato_fev_2026.pdf", clientId: clients[0].id, category: "Bancário", status: "Em análise" },
    { id: id(), name: "folha_fev_2026.pdf", clientId: clients[2].id, category: "DP", status: "Validado" }
  ];
  knowledge = [
    { id: id(), title: "Checklist de fechamento mensal", category: "Fiscal", content: "Conferir notas, extratos, impostos, folha e revisão final." },
    { id: id(), title: "Resposta padrão sobre pró-labore", category: "Atendimento", content: "Usar comunicação padronizada, linguagem clara e registrar confirmação do cliente." }
  ];
  renderAll();
}

function resetAll() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  location.reload();
}

function clientNameById(clientId) {
  const c = clients.find(x => x.id === clientId);
  return c ? c.name : "Sem cliente";
}

function klass(value) {
  if (["Alto", "Crítico", "Alta", "Inconsistente"].includes(value)) return "danger";
  if (["Médio", "Atenção", "Média", "Em análise"].includes(value)) return "warning";
  if (["Baixo", "Concluída", "Resolvida", "Validado"].includes(value)) return "success";
  return "";
}

function setAuthState(isLogged) {
  if (isLogged) localStorage.setItem(STORAGE_KEYS.auth, "true");
  else localStorage.removeItem(STORAGE_KEYS.auth);
  renderAuth();
}

function renderAuth() {
  const isLogged = localStorage.getItem(STORAGE_KEYS.auth) === "true";
  document.getElementById("loginView").classList.toggle("hidden", isLogged);
  document.getElementById("appView").classList.toggle("hidden", !isLogged);
}

function login() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();
  const error = document.getElementById("loginError");
  if (email === DEMO_USER.email && password === DEMO_USER.password) {
    error.classList.add("hidden");
    setAuthState(true);
  } else {
    error.classList.remove("hidden");
  }
}

function logout() {
  setAuthState(false);
}

function renderClientSelects() {
  const opts = clients.length
    ? clients.map(c => `<option value="${c.id}">${c.name}</option>`).join("")
    : `<option value="">Cadastre um cliente primeiro</option>`;
  ["taskClient","pendingClient","docClient"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = opts;
  });
}

function renderClientsTable() {
  const filterRisk = document.getElementById("clientFilterRisk").value;
  const filtered = filterRisk ? clients.filter(c => c.risk === filterRisk) : clients;
  const wrap = document.getElementById("clientsTableWrap");
  if (!filtered.length) {
    wrap.innerHTML = `<div class="empty-state">Nenhum cliente encontrado.</div>`;
    return;
  }
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Nome</th><th>Regime</th><th>Responsável</th><th>Risco</th><th>Ações</th></tr></thead>
      <tbody>
      ${filtered.map(c => `
        <tr>
          <td>${c.name}</td>
          <td>${c.regime}</td>
          <td>${c.owner}</td>
          <td><span class="tag ${klass(c.risk)}">${c.risk}</span></td>
          <td>
            <div class="action-row">
              <button class="btn-inline" onclick="openEditClient('${c.id}')">Editar</button>
              <button class="btn-inline" onclick="deleteClient('${c.id}')">Excluir</button>
            </div>
          </td>
        </tr>
      `).join("")}
      </tbody>
    </table>`;
}

function renderTaskColumns() {
  const filterStatus = document.getElementById("taskFilterStatus").value;
  const mapping = {
    "Nova": "colNova",
    "Em andamento": "colAndamento",
    "Em revisão": "colRevisao",
    "Concluída": "colConcluida"
  };
  Object.values(mapping).forEach(id => document.getElementById(id).innerHTML = "");
  const filtered = filterStatus ? tasks.filter(t => t.status === filterStatus) : tasks;
  filtered.forEach(t => {
    const el = document.createElement("div");
    el.className = "task-card";
    el.innerHTML = `
      <strong>${t.title}</strong>
      <span>Cliente: ${clientNameById(t.clientId)}</span><br>
      <span>Responsável: ${t.owner}</span>
      <div class="tag-row">
        <span class="tag ${klass(t.priority)}">${t.priority}</span>
        <button class="btn-inline" onclick="cycleTaskStatus('${t.id}')">Avançar status</button>
        <button class="btn-inline" onclick="openEditTask('${t.id}')">Editar</button>
        <button class="btn-inline" onclick="deleteTask('${t.id}')">Excluir</button>
      </div>`;
    document.getElementById(mapping[t.status]).appendChild(el);
  });
  Object.values(mapping).forEach(colId => {
    if (!document.getElementById(colId).innerHTML.trim()) document.getElementById(colId).innerHTML = `<div class="empty-state">Sem itens</div>`;
  });
}

function renderPendingTable() {
  const filterLevel = document.getElementById("pendingFilterLevel").value;
  const filtered = filterLevel ? pendings.filter(p => p.level === filterLevel) : pendings;
  const wrap = document.getElementById("pendingTableWrap");
  if (!filtered.length) {
    wrap.innerHTML = `<div class="empty-state">Nenhuma pendência encontrada.</div>`;
    return;
  }
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Descrição</th><th>Cliente</th><th>Nível</th><th>Status</th><th>Ações</th></tr></thead>
      <tbody>
      ${filtered.map(p => `
        <tr>
          <td>${p.description}</td>
          <td>${clientNameById(p.clientId)}</td>
          <td><span class="tag ${klass(p.level)}">${p.level}</span></td>
          <td><span class="tag ${klass(p.status)}">${p.status}</span></td>
          <td>
            <div class="action-row">
              <button class="btn-inline" onclick="togglePendingStatus('${p.id}')">Alternar</button>
              <button class="btn-inline" onclick="openEditPending('${p.id}')">Editar</button>
              <button class="btn-inline" onclick="deletePending('${p.id}')">Excluir</button>
            </div>
          </td>
        </tr>
      `).join("")}
      </tbody>
    </table>`;
}

function renderDocumentsTable() {
  const wrap = document.getElementById("documentsTableWrap");
  if (!documentsList.length) {
    wrap.innerHTML = `<div class="empty-state">Nenhum documento cadastrado.</div>`;
    return;
  }
  wrap.innerHTML = `
    <table>
      <thead><tr><th>Arquivo</th><th>Cliente</th><th>Categoria</th><th>Status</th><th>Ações</th></tr></thead>
      <tbody>
      ${documentsList.map(d => `
        <tr>
          <td>${d.name}</td>
          <td>${clientNameById(d.clientId)}</td>
          <td>${d.category}</td>
          <td><span class="tag ${klass(d.status)}">${d.status}</span></td>
          <td>
            <div class="action-row">
              <button class="btn-inline" onclick="openEditDocument('${d.id}')">Editar</button>
              <button class="btn-inline" onclick="deleteDocument('${d.id}')">Excluir</button>
            </div>
          </td>
        </tr>
      `).join("")}
      </tbody>
    </table>`;
}

function renderKnowledge() {
  const grid = document.getElementById("knowledgeGrid");
  if (!knowledge.length) {
    grid.innerHTML = `<div class="empty-state">Nenhum artigo cadastrado.</div>`;
    return;
  }
  grid.innerHTML = knowledge.map(k => `
    <div class="knowledge-card">
      <strong>${k.title}</strong>
      <span>${k.category}</span>
      <p>${k.content}</p>
      <div class="action-row">
        <button class="btn-inline" onclick="openEditKnowledge('${k.id}')">Editar</button>
        <button class="btn-inline" onclick="deleteKnowledge('${k.id}')">Excluir</button>
      </div>
    </div>
  `).join("");
}

function renderDashboard() {
  document.getElementById("statClients").textContent = clients.length;
  document.getElementById("statOpenTasks").textContent = tasks.filter(t => t.status !== "Concluída").length;
  document.getElementById("statCriticalPending").textContent = pendings.filter(p => p.level === "Crítico" && p.status === "Aberta").length;
  document.getElementById("statDocuments").textContent = documentsList.length;

  document.getElementById("dashboardClients").innerHTML = clients.length ? clients.slice(-4).reverse().map(c => `
    <div class="list-item">
      <strong>${c.name}</strong>
      <span>${c.regime} • ${c.owner}</span>
      <div class="tag-row"><span class="tag ${klass(c.risk)}">${c.risk}</span></div>
    </div>
  `).join("") : `<div class="empty-state">Sem clientes.</div>`;

  const statuses = ["Nova", "Em andamento", "Em revisão", "Concluída"];
  document.getElementById("dashboardTaskStatus").innerHTML = statuses.map(s => `
    <div class="list-item">
      <strong>${s}</strong>
      <span>${tasks.filter(t => t.status === s).length} tarefa(s)</span>
    </div>
  `).join("");

  document.getElementById("dashboardPending").innerHTML = pendings.length ? pendings.slice(-4).reverse().map(p => `
    <div class="list-item">
      <strong>${p.description}</strong>
      <span>${clientNameById(p.clientId)}</span>
      <div class="tag-row">
        <span class="tag ${klass(p.level)}">${p.level}</span>
        <span class="tag ${klass(p.status)}">${p.status}</span>
      </div>
    </div>
  `).join("") : `<div class="empty-state">Sem pendências.</div>`;
}

function renderAll() {
  saveAll();
  renderClientSelects();
  renderClientsTable();
  renderTaskColumns();
  renderPendingTable();
  renderDocumentsTable();
  renderKnowledge();
  renderDashboard();
}

function addClient() {
  const name = document.getElementById("clientName").value.trim();
  const regime = document.getElementById("clientRegime").value;
  const owner = document.getElementById("clientOwner").value.trim();
  const risk = document.getElementById("clientRisk").value;
  if (!name || !owner) return;
  clients.push({ id: id(), name, regime, owner, risk });
  document.getElementById("clientName").value = "";
  document.getElementById("clientOwner").value = "";
  renderAll();
}

function addTask() {
  if (!clients.length) return alert("Cadastre pelo menos um cliente primeiro.");
  const title = document.getElementById("taskTitle").value.trim();
  const clientId = document.getElementById("taskClient").value;
  const owner = document.getElementById("taskOwner").value.trim();
  const priority = document.getElementById("taskPriority").value;
  const status = document.getElementById("taskStatus").value;
  if (!title || !owner) return;
  tasks.push({ id: id(), title, clientId, owner, priority, status });
  document.getElementById("taskTitle").value = "";
  document.getElementById("taskOwner").value = "";
  renderAll();
}

function addPending() {
  if (!clients.length) return alert("Cadastre pelo menos um cliente primeiro.");
  const description = document.getElementById("pendingDescription").value.trim();
  const clientId = document.getElementById("pendingClient").value;
  const level = document.getElementById("pendingLevel").value;
  const status = document.getElementById("pendingStatus").value;
  if (!description) return;
  pendings.push({ id: id(), description, clientId, level, status });
  document.getElementById("pendingDescription").value = "";
  renderAll();
}

function addDocument() {
  if (!clients.length) return alert("Cadastre pelo menos um cliente primeiro.");
  const name = document.getElementById("docName").value.trim();
  const clientId = document.getElementById("docClient").value;
  const category = document.getElementById("docCategory").value;
  const status = document.getElementById("docStatus").value;
  if (!name) return;
  documentsList.push({ id: id(), name, clientId, category, status });
  document.getElementById("docName").value = "";
  renderAll();
}

function addKnowledge() {
  const title = document.getElementById("knowledgeTitle").value.trim();
  const category = document.getElementById("knowledgeCategory").value;
  const content = document.getElementById("knowledgeContent").value.trim();
  if (!title || !content) return;
  knowledge.push({ id: id(), title, category, content });
  document.getElementById("knowledgeTitle").value = "";
  document.getElementById("knowledgeContent").value = "";
  renderAll();
}

function deleteClient(clientId) {
  clients = clients.filter(c => c.id !== clientId);
  tasks = tasks.filter(t => t.clientId !== clientId);
  pendings = pendings.filter(p => p.clientId !== clientId);
  documentsList = documentsList.filter(d => d.clientId !== clientId);
  renderAll();
}
function deleteTask(taskId) { tasks = tasks.filter(t => t.id !== taskId); renderAll(); }
function deletePending(pendingId) { pendings = pendings.filter(p => p.id !== pendingId); renderAll(); }
function deleteDocument(docId) { documentsList = documentsList.filter(d => d.id !== docId); renderAll(); }
function deleteKnowledge(kId) { knowledge = knowledge.filter(k => k.id !== kId); renderAll(); }

function cycleTaskStatus(taskId) {
  const order = ["Nova", "Em andamento", "Em revisão", "Concluída"];
  tasks = tasks.map(t => t.id === taskId ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t);
  renderAll();
}

function togglePendingStatus(pendingId) {
  pendings = pendings.map(p => p.id === pendingId ? { ...p, status: p.status === "Aberta" ? "Resolvida" : "Aberta" } : p);
  renderAll();
}

function openModal(title, innerHtml, onSave) {
  document.getElementById("modalTitle").textContent = title;
  const body = document.getElementById("modalBody");
  body.innerHTML = innerHtml + `<div class="action-row" style="margin-top:14px"><button id="modalSaveBtn" class="btn btn-primary">Salvar</button></div>`;
  document.getElementById("modalOverlay").classList.remove("hidden");
  document.getElementById("modalSaveBtn").onclick = onSave;
}

function closeModal() {
  document.getElementById("modalOverlay").classList.add("hidden");
}

function openEditClient(clientId) {
  const c = clients.find(x => x.id === clientId);
  openModal("Editar cliente", `
    <div class="form-grid">
      <div class="field"><label>Nome</label><input id="editClientName" value="${c.name}"></div>
      <div class="field"><label>Regime</label>
        <select id="editClientRegime">
          ${["Simples Nacional","Lucro Presumido","Lucro Real"].map(v => `<option ${c.regime===v?"selected":""}>${v}</option>`).join("")}
        </select>
      </div>
      <div class="field"><label>Responsável</label><input id="editClientOwner" value="${c.owner}"></div>
      <div class="field"><label>Risco</label>
        <select id="editClientRisk">
          ${["Baixo","Médio","Alto"].map(v => `<option ${c.risk===v?"selected":""}>${v}</option>`).join("")}
        </select>
      </div>
    </div>
  `, () => {
    c.name = document.getElementById("editClientName").value.trim();
    c.regime = document.getElementById("editClientRegime").value;
    c.owner = document.getElementById("editClientOwner").value.trim();
    c.risk = document.getElementById("editClientRisk").value;
    closeModal();
    renderAll();
  });
}

function openEditTask(taskId) {
  const t = tasks.find(x => x.id === taskId);
  openModal("Editar tarefa", `
    <div class="form-grid">
      <div class="field"><label>Título</label><input id="editTaskTitle" value="${t.title}"></div>
      <div class="field"><label>Cliente</label>
        <select id="editTaskClient">${clients.map(c => `<option value="${c.id}" ${t.clientId===c.id?"selected":""}>${c.name}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Responsável</label><input id="editTaskOwner" value="${t.owner}"></div>
      <div class="field"><label>Prioridade</label>
        <select id="editTaskPriority">${["Baixa","Média","Alta"].map(v => `<option ${t.priority===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="editTaskStatus">${["Nova","Em andamento","Em revisão","Concluída"].map(v => `<option ${t.status===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
    </div>
  `, () => {
    t.title = document.getElementById("editTaskTitle").value.trim();
    t.clientId = document.getElementById("editTaskClient").value;
    t.owner = document.getElementById("editTaskOwner").value.trim();
    t.priority = document.getElementById("editTaskPriority").value;
    t.status = document.getElementById("editTaskStatus").value;
    closeModal();
    renderAll();
  });
}

function openEditPending(pendingId) {
  const p = pendings.find(x => x.id === pendingId);
  openModal("Editar pendência", `
    <div class="form-grid">
      <div class="field"><label>Descrição</label><input id="editPendingDesc" value="${p.description}"></div>
      <div class="field"><label>Cliente</label>
        <select id="editPendingClient">${clients.map(c => `<option value="${c.id}" ${p.clientId===c.id?"selected":""}>${c.name}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Nível</label>
        <select id="editPendingLevel">${["Normal","Atenção","Crítico"].map(v => `<option ${p.level===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="editPendingStatus">${["Aberta","Resolvida"].map(v => `<option ${p.status===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
    </div>
  `, () => {
    p.description = document.getElementById("editPendingDesc").value.trim();
    p.clientId = document.getElementById("editPendingClient").value;
    p.level = document.getElementById("editPendingLevel").value;
    p.status = document.getElementById("editPendingStatus").value;
    closeModal();
    renderAll();
  });
}

function openEditDocument(docId) {
  const d = documentsList.find(x => x.id === docId);
  openModal("Editar documento", `
    <div class="form-grid">
      <div class="field"><label>Arquivo</label><input id="editDocName" value="${d.name}"></div>
      <div class="field"><label>Cliente</label>
        <select id="editDocClient">${clients.map(c => `<option value="${c.id}" ${d.clientId===c.id?"selected":""}>${c.name}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Categoria</label>
        <select id="editDocCategory">${["Fiscal","Contábil","DP","Societário","Bancário"].map(v => `<option ${d.category===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
      <div class="field"><label>Status</label>
        <select id="editDocStatus">${["Recebido","Em análise","Validado","Inconsistente"].map(v => `<option ${d.status===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
    </div>
  `, () => {
    d.name = document.getElementById("editDocName").value.trim();
    d.clientId = document.getElementById("editDocClient").value;
    d.category = document.getElementById("editDocCategory").value;
    d.status = document.getElementById("editDocStatus").value;
    closeModal();
    renderAll();
  });
}

function openEditKnowledge(kId) {
  const k = knowledge.find(x => x.id === kId);
  openModal("Editar artigo", `
    <div class="form-grid">
      <div class="field"><label>Título</label><input id="editKnowledgeTitle" value="${k.title}"></div>
      <div class="field"><label>Categoria</label>
        <select id="editKnowledgeCategory">${["Fiscal","Contábil","DP","Societário","Atendimento"].map(v => `<option ${k.category===v?"selected":""}>${v}</option>`).join("")}</select>
      </div>
      <div class="field field-full"><label>Conteúdo</label><textarea id="editKnowledgeContent" rows="5">${k.content}</textarea></div>
    </div>
  `, () => {
    k.title = document.getElementById("editKnowledgeTitle").value.trim();
    k.category = document.getElementById("editKnowledgeCategory").value;
    k.content = document.getElementById("editKnowledgeContent").value.trim();
    closeModal();
    renderAll();
  });
}

function copilotAnswer(question) {
  const q = question.toLowerCase();

  if (q.includes("pendências críticas")) {
    const crit = pendings.filter(p => p.level === "Crítico" && p.status === "Aberta");
    return crit.length
      ? `Há ${crit.length} pendência(s) crítica(s) aberta(s): ` + crit.map(p => `${p.description} (${clientNameById(p.clientId)})`).join("; ")
      : "Não há pendências críticas abertas no momento.";
  }

  if (q.includes("risco alto") || q.includes("clientes com risco")) {
    const high = clients.filter(c => c.risk === "Alto");
    return high.length
      ? "Clientes com risco alto: " + high.map(c => c.name).join(", ") + "."
      : "Não há clientes com risco alto cadastrados.";
  }

  if (q.includes("tarefas em andamento") || q.includes("resumo das tarefas")) {
    const active = tasks.filter(t => t.status === "Em andamento");
    return active.length
      ? "Tarefas em andamento: " + active.map(t => `${t.title} (${clientNameById(t.clientId)})`).join("; ")
      : "Não há tarefas em andamento.";
  }

  if (q.includes("artigos") || q.includes("biblioteca")) {
    return knowledge.length
      ? "Artigos cadastrados: " + knowledge.map(k => `${k.title} [${k.category}]`).join("; ")
      : "Não há artigos cadastrados na biblioteca.";
  }

  if (q.includes("documentos")) {
    return documentsList.length
      ? "Documentos cadastrados: " + documentsList.map(d => `${d.name} (${clientNameById(d.clientId)})`).join("; ")
      : "Não há documentos cadastrados.";
  }

  return "Como versão demonstrativa, eu respondo com base nos dados cadastrados aqui no sistema. Experimente perguntar sobre pendências críticas, clientes com risco alto, tarefas em andamento ou artigos da biblioteca.";
}

function appendBubble(text, type) {
  const box = document.getElementById("chatBox");
  const div = document.createElement("div");
  div.className = `bubble ${type}`;
  div.textContent = text;
  box.appendChild(div);
  box.scrollTop = box.scrollHeight;
}

function sendCopilot() {
  const input = document.getElementById("copilotInput");
  const text = input.value.trim();
  if (!text) return;
  appendBubble(text, "user");
  input.value = "";
  setTimeout(() => appendBubble(copilotAnswer(text), "bot"), 250);
}

function bindEvents() {
  document.getElementById("loginBtn").addEventListener("click", login);
  document.getElementById("logoutBtn").addEventListener("click", logout);
  document.getElementById("seedDataBtn").addEventListener("click", seedData);
  document.getElementById("resetDataBtn").addEventListener("click", resetAll);
  document.getElementById("addClientBtn").addEventListener("click", addClient);
  document.getElementById("addTaskBtn").addEventListener("click", addTask);
  document.getElementById("addPendingBtn").addEventListener("click", addPending);
  document.getElementById("addDocBtn").addEventListener("click", addDocument);
  document.getElementById("addKnowledgeBtn").addEventListener("click", addKnowledge);
  document.getElementById("closeModalBtn").addEventListener("click", closeModal);
  document.getElementById("sendCopilotBtn").addEventListener("click", sendCopilot);
  document.getElementById("copilotInput").addEventListener("keydown", e => {
    if (e.key === "Enter") sendCopilot();
  });

  document.querySelectorAll(".chip-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.getElementById("copilotInput").value = btn.textContent;
      sendCopilot();
    });
  });

  document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
      const screen = button.dataset.screen;
      document.querySelectorAll(".nav-item").forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");
      document.querySelectorAll(".screen").forEach(section => section.classList.remove("active"));
      document.getElementById(`screen-${screen}`).classList.add("active");
      document.getElementById("pageTitle").textContent = pageMeta[screen].title;
      document.getElementById("pageSubtitle").textContent = pageMeta[screen].subtitle;
    });
  });

  ["clientFilterRisk","taskFilterStatus","pendingFilterLevel"].forEach(id => {
    document.getElementById(id).addEventListener("change", renderAll);
  });
}

bindEvents();
renderAuth();
renderAll();
