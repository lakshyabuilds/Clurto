// Clurto - Client Onboarding AI Employee Frontend Logic

// App State
let state = {
  clients: [],
  settings: {
    nvidiaKey: "",
    notionToken: "",
    notionDbId: "",
    airtableToken: "",
    airtableBaseId: "",
    airtableTableName: ""
  },
  activeTab: "dashboard",
  theme: "dark",
  activeClientDraft: null
};

// Initial Load
document.addEventListener("DOMContentLoaded", () => {
  loadTheme();
  loadSettings();
  loadClients();
  updateMetrics();
  renderCRMTable();
  renderRecentDashboard();
  updateIntegrationDots();
  
  // Bind auto-save to settings inputs on input stroke
  document.querySelectorAll(".setting-input").forEach(input => {
    input.addEventListener("input", saveSettingsSilent);
  });
  
  lucide.createIcons();
});

// THEME SYSTEM
function loadTheme() {
  const savedTheme = localStorage.getItem("clurto_theme") || "dark";
  state.theme = savedTheme;
  document.documentElement.setAttribute("data-theme", savedTheme);
  
  const iconLight = document.getElementById("theme-icon-light");
  const iconDark = document.getElementById("theme-icon-dark");
  const toggleText = document.getElementById("theme-toggle-text");
  
  if (savedTheme === "light") {
    iconLight.classList.remove("hidden");
    iconDark.classList.add("hidden");
    toggleText.textContent = "Light Mode";
  } else {
    iconLight.classList.add("hidden");
    iconDark.classList.remove("hidden");
    toggleText.textContent = "Dark Mode";
  }
}

function toggleTheme() {
  const newTheme = state.theme === "dark" ? "light" : "dark";
  state.theme = newTheme;
  localStorage.setItem("clurto_theme", newTheme);
  loadTheme();
}

// SETTINGS SYSTEM
function loadSettings() {
  const savedSettings = localStorage.getItem("clurto_settings");
  if (savedSettings) {
    state.settings = JSON.parse(savedSettings);
    
    // Populate settings inputs
    document.getElementById("settings-nvidia-key").value = state.settings.nvidiaKey || "";
    document.getElementById("settings-notion-token").value = state.settings.notionToken || "";
    document.getElementById("settings-notion-db").value = state.settings.notionDbId || "";
    document.getElementById("settings-airtable-token").value = state.settings.airtableToken || "";
    document.getElementById("settings-airtable-base").value = state.settings.airtableBaseId || "";
    document.getElementById("settings-airtable-table").value = state.settings.airtableTableName || "";
  }
}

function saveSettings() {
  state.settings = {
    nvidiaKey: document.getElementById("settings-nvidia-key").value.trim(),
    notionToken: document.getElementById("settings-notion-token").value.trim(),
    notionDbId: document.getElementById("settings-notion-db").value.trim(),
    airtableToken: document.getElementById("settings-airtable-token").value.trim(),
    airtableBaseId: document.getElementById("settings-airtable-base").value.trim(),
    airtableTableName: document.getElementById("settings-airtable-table").value.trim()
  };
  
  localStorage.setItem("clurto_settings", JSON.stringify(state.settings));
  
  const status = document.getElementById("settings-status");
  status.textContent = "Settings saved successfully! Refreshing connections...";
  status.style.color = "var(--text-color)";
  
  setTimeout(() => {
    status.textContent = "All changes saved automatically.";
    status.style.color = "var(--text-muted)";
  }, 3000);

  updateIntegrationDots();
}

function saveSettingsSilent() {
  state.settings = {
    nvidiaKey: document.getElementById("settings-nvidia-key").value.trim(),
    notionToken: document.getElementById("settings-notion-token").value.trim(),
    notionDbId: document.getElementById("settings-notion-db").value.trim(),
    airtableToken: document.getElementById("settings-airtable-token").value.trim(),
    airtableBaseId: document.getElementById("settings-airtable-base").value.trim(),
    airtableTableName: document.getElementById("settings-airtable-table").value.trim()
  };
  localStorage.setItem("clurto_settings", JSON.stringify(state.settings));
  updateIntegrationDots();
}

function updateIntegrationDots() {
  const nvidiaDot = document.getElementById("status-nvidia-dot");
  const notionDot = document.getElementById("status-notion-dot");
  const airtableDot = document.getElementById("status-airtable-dot");

  // NVIDIA is active by default because we provide a fallback token
  nvidiaDot.classList.add("active");

  if (state.settings.notionToken && state.settings.notionDbId) {
    notionDot.classList.add("active");
  } else {
    notionDot.classList.remove("active");
  }

  if (state.settings.airtableToken && state.settings.airtableBaseId && state.settings.airtableTableName) {
    airtableDot.classList.add("active");
  } else {
    airtableDot.classList.remove("active");
  }
}

// CLIENTS DATA STORAGE
function loadClients() {
  const savedClients = localStorage.getItem("clurto_clients");
  state.clients = savedClients ? JSON.parse(savedClients) : [];
}

function saveClients() {
  localStorage.setItem("clurto_clients", JSON.stringify(state.clients));
}

// TAB NAVIGATION
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update nav buttons
  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.classList.remove("active");
  });
  document.getElementById(`nav-${tabId}`).classList.add("active");
  
  // Update content sections
  document.querySelectorAll(".tab-content").forEach(section => {
    section.classList.remove("active");
  });
  document.getElementById(`tab-${tabId}`).classList.add("active");
  
  // Tab-specific refreshes
  if (tabId === "dashboard") {
    updateMetrics();
    renderRecentDashboard();
  } else if (tabId === "crm") {
    renderCRMTable();
  }
  
  lucide.createIcons();
}

// PRESETS LOADER
function loadPresetTranscript() {
  const select = document.getElementById("preset-selector");
  const textInput = document.getElementById("transcript-input");
  
  if (select.value) {
    const selected = sampleTranscripts.find(t => t.id === select.value);
    if (selected) {
      textInput.value = selected.text;
    }
  } else {
    textInput.value = "";
  }
}

// AGENT LOGGING UTILITY
function logToConsole(agentName, message, type = "info") {
  const consoleEl = document.getElementById("agent-console");
  
  // Remove placeholder if present
  const placeholder = consoleEl.querySelector(".console-placeholder");
  if (placeholder) {
    consoleEl.innerHTML = "";
  }
  
  const line = document.createElement("p");
  line.className = `console-log-line ${type === "error" ? "log-error" : ""} ${type === "success" ? "log-success" : ""}`;
  
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  
  let agentClass = "";
  if (agentName.includes("Parser")) agentClass = "log-agent-parser";
  else if (agentName.includes("Strategist")) agentClass = "log-agent-brief";
  else if (agentName.includes("Sync")) agentClass = "log-agent-sync";
  
  line.innerHTML = `
    <span class="log-time">[${time}]</span>
    <span class="log-agent ${agentClass}">${agentName}:</span>
    <span>${message}</span>
  `;
  
  consoleEl.appendChild(line);
  consoleEl.scrollTop = consoleEl.scrollHeight;
}

// ONBOARDING WORKFLOW (NVIDIA NIM AGENTS)
async function startOnboardingAgent() {
  const transcriptText = document.getElementById("transcript-input").value.trim();
  const runBtn = document.getElementById("run-agent-btn");
  
  if (!transcriptText) {
    alert("Please input or paste a call transcript first.");
    return;
  }
  
  // Disable button
  runBtn.disabled = true;
  runBtn.innerHTML = `<i data-lucide="loader" class="animate-spin"></i> Processing...`;
  lucide.createIcons();
  
  // Clear Console
  document.getElementById("agent-console").innerHTML = "";
  
  try {
    logToConsole("System", "Initializing Clurto Agent Workspace...");
    await delay(600);
    
    // Set headers (Nvidia API Key from settings or backend default fallback)
    const headers = {};
    if (state.settings.nvidiaKey) {
      headers["Authorization"] = `Bearer ${state.settings.nvidiaKey}`;
    }
    
    // STEP 1: PARSING AGENT
    logToConsole("Intake Parser Agent", "Activating parsing pipeline...");
    await delay(500);
    logToConsole("Intake Parser Agent", "Transmitting transcript to Mistral Large 3 NIM...");
    
    const parseSystemPrompt = `You are Clurto's Intake Parser Agent. Analyze the following transcript of a client onboarding call.
Extract the client details and output ONLY a raw JSON object with the following fields:
{
  "companyName": "string or empty if not found",
  "clientName": "string or empty if not found",
  "email": "string or empty if not found",
  "phone": "string or empty if not found",
  "budget": "string or empty if not found",
  "timeline": "string or empty if not found",
  "projectType": "string or empty if not found",
  "painPoints": ["array of strings detailing bottlenecks"],
  "requirements": ["array of strings detailing project deliverables/requirements"],
  "missingInfo": ["array of strings detailing missing contact/project info or actions needed"]
}
CRITICAL: Do NOT wrap the JSON in markdown code blocks like \`\`\`json. Output ONLY the raw JSON string starting with { and ending with }.`;

    const parsePayload = {
      model: "mistralai/mistral-large-3-675b-instruct-2512",
      messages: [
        { role: "system", content: parseSystemPrompt },
        { role: "user", content: `Here is the transcript:\n\n${transcriptText}` }
      ],
      max_tokens: 1500,
      temperature: 0.1
    };

    const parseResponse = await fetch("/api/nvidia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers
      },
      body: JSON.stringify(parsePayload)
    });

    if (!parseResponse.ok) {
      let errMsg = parseResponse.statusText;
      try {
        const errJson = await parseResponse.json();
        if (errJson && errJson.message) {
          errMsg = errJson.message;
        }
      } catch (e) {}
      throw new Error(`Parsing Agent failed: ${errMsg}`);
    }

    const parseData = await parseResponse.json();
    let extractedDetails;
    
    try {
      const rawText = parseData.choices[0].message.content.trim();
      // Safeguard in case model output contains markdown code fence
      const cleanJsonText = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/, "");
      extractedDetails = JSON.parse(cleanJsonText);
    } catch (e) {
      console.error("JSON parse error on model output:", parseData.choices[0].message.content);
      throw new Error("Failed to parse extracted JSON fields from Nvidia response.");
    }
    
    logToConsole("Intake Parser Agent", `Success! Extracted Company profile: "${extractedDetails.companyName || "Unknown"}"`);
    await delay(400);
    logToConsole("Intake Parser Agent", `Variables parsed: Client: ${extractedDetails.clientName || "N/A"}, Email: ${extractedDetails.email || "N/A"}`);
    await delay(300);

    // STEP 2: BRIEF STRATEGY AGENT
    logToConsole("Brief Strategy Agent", "Generating comprehensive project scope...");
    await delay(400);
    logToConsole("Brief Strategy Agent", "Drafting deliverables, budget spacing, and timeline phases...");

    const briefSystemPrompt = `You are Clurto's Project Strategist Agent. Write a comprehensive Project Onboarding Brief in Markdown based on this extracted client profile and full call transcript:
Client Profile: ${JSON.stringify(extractedDetails)}
Call Transcript: ${transcriptText}

Create a highly detailed, professional brief. Use standard Markdown headings. Include these sections:
# Project Onboarding Brief: [Company Name]
## 1. Executive Summary
## 2. Target Audience & Business Goals
## 3. Scope of Work & Key Deliverables
## 4. Technical Stack & Suggested Integrations
## 5. Timeline, Phasing & Milestones
## 6. Budget Allocation Recommendations
## 7. Action Items & Critical Next Steps`;

    const briefPayload = {
      model: "mistralai/mistral-large-3-675b-instruct-2512",
      messages: [
        { role: "system", content: briefSystemPrompt },
        { role: "user", content: "Generate the markdown project brief now." }
      ],
      max_tokens: 2048,
      temperature: 0.15
    };

    const briefResponse = await fetch("/api/nvidia", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...headers
      },
      body: JSON.stringify(briefPayload)
    });

    if (!briefResponse.ok) {
      let errMsg = briefResponse.statusText;
      try {
        const errJson = await briefResponse.json();
        if (errJson && errJson.message) {
          errMsg = errJson.message;
        }
      } catch (e) {}
      throw new Error(`Strategy Agent failed: ${errMsg}`);
    }

    const briefData = await briefResponse.json();
    const briefContent = briefData.choices[0].message.content;

    logToConsole("Brief Strategy Agent", "Brief drafted successfully! Size: " + briefContent.length + " bytes.");
    await delay(500);
    logToConsole("System", "Onboarding analysis complete. Redirecting to review portal...", "success");
    await delay(800);

    // Store draft in state
    state.activeClientDraft = {
      clientData: extractedDetails,
      brief: briefContent
    };

    // Transition to Review Screen
    populateReviewScreen(extractedDetails, briefContent);
    document.getElementById("intake-input-section").classList.add("hidden");
    document.getElementById("intake-review-section").classList.remove("hidden");

  } catch (error) {
    console.error(error);
    logToConsole("System Error", error.message, "error");
  } finally {
    // Reset button
    runBtn.disabled = false;
    runBtn.innerHTML = `<i data-lucide="play"></i> <span>Run AI Employee</span>`;
    lucide.createIcons();
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// POPULATE REVIEW FORM
function populateReviewScreen(data, brief) {
  document.getElementById("review-company").value = data.companyName || "";
  document.getElementById("review-client").value = data.clientName || "";
  document.getElementById("review-type").value = data.projectType || "";
  document.getElementById("review-email").value = data.email || "";
  document.getElementById("review-phone").value = data.phone || "";
  document.getElementById("review-budget").value = data.budget || "";
  document.getElementById("review-timeline").value = data.timeline || "";
  
  document.getElementById("review-pain-points").value = (data.painPoints || []).join("\n");
  document.getElementById("review-requirements").value = (data.requirements || []).join("\n");
  document.getElementById("review-missing").value = (data.missingInfo || []).join("\n");
  
  document.getElementById("review-brief").value = brief || "";
}

function resetIntake() {
  state.activeClientDraft = null;
  document.getElementById("transcript-input").value = "";
  document.getElementById("preset-selector").value = "";
  
  // Reset Console
  document.getElementById("agent-console").innerHTML = `
    <div class="console-placeholder">
      <i data-lucide="terminal" class="placeholder-icon animate-pulse"></i>
      <p>Waiting for transcript input. Click "Run AI Employee" to launch the intake agents.</p>
    </div>
  `;
  
  document.getElementById("intake-review-section").classList.add("hidden");
  document.getElementById("intake-input-section").classList.remove("hidden");
  lucide.createIcons();
}

// SAVE TO LOCAL CRM
function saveActiveClientToCRM() {
  const company = document.getElementById("review-company").value.trim();
  const client = document.getElementById("review-client").value.trim();
  
  if (!company || !client) {
    alert("Company Name and Client Name are required.");
    return;
  }
  
  const clientObj = {
    id: "client_" + Date.now(),
    companyName: company,
    clientName: client,
    projectType: document.getElementById("review-type").value.trim(),
    email: document.getElementById("review-email").value.trim(),
    phone: document.getElementById("review-phone").value.trim(),
    budget: document.getElementById("review-budget").value.trim(),
    timeline: document.getElementById("review-timeline").value.trim(),
    painPoints: document.getElementById("review-pain-points").value.split("\n").filter(l => l.trim()),
    requirements: document.getElementById("review-requirements").value.split("\n").filter(l => l.trim()),
    missingInfo: document.getElementById("review-missing").value.split("\n").filter(l => l.trim()),
    brief: document.getElementById("review-brief").value,
    created_at: new Date().toISOString(),
    syncStatus: {
      notion: { synced: false, url: "" },
      airtable: { synced: false, url: "" }
    }
  };
  
  state.clients.unshift(clientObj);
  saveClients();
  resetIntake();
  switchTab("crm");
}

// RENDER CRM TABLE
function renderCRMTable() {
  const tbody = document.getElementById("crm-database-tbody");
  tbody.innerHTML = "";
  
  if (state.clients.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">No clients onboarded.</td>
      </tr>
    `;
    return;
  }
  
  state.clients.forEach(client => {
    const tr = document.createElement("tr");
    
    // Notion Sync Status cell markup
    let notionSyncMarkup = "";
    if (client.syncStatus.notion && client.syncStatus.notion.synced) {
      notionSyncMarkup = `
        <a href="${client.syncStatus.notion.url}" target="_blank" class="sync-success-link" title="Open Notion Page">
          <i data-lucide="check-square"></i> Synced
        </a>
      `;
    } else {
      notionSyncMarkup = `
        <button class="btn-sync-action" onclick="syncClient('${client.id}', 'notion', this)">
          <i data-lucide="refresh-cw"></i> Sync
        </button>
      `;
    }

    // Airtable Sync Status cell markup
    let airtableSyncMarkup = "";
    if (client.syncStatus.airtable && client.syncStatus.airtable.synced) {
      airtableSyncMarkup = `
        <a href="${client.syncStatus.airtable.url}" target="_blank" class="sync-success-link" title="Open Airtable Table">
          <i data-lucide="columns"></i> Synced
        </a>
      `;
    } else {
      airtableSyncMarkup = `
        <button class="btn-sync-action" onclick="syncClient('${client.id}', 'airtable', this)">
          <i data-lucide="refresh-cw"></i> Sync
        </button>
      `;
    }

    tr.innerHTML = `
      <td>
        <strong style="display:block">${client.companyName}</strong>
        <span style="font-size:0.75rem; color:var(--text-muted)">Created ${new Date(client.created_at).toLocaleDateString()}</span>
      </td>
      <td>
        <div>${client.clientName}</div>
        <div style="font-size:0.8rem; color:var(--text-muted)">${client.email || ""}</div>
      </td>
      <td>
        <div>${client.projectType || "General Consulting"}</div>
      </td>
      <td>
        <div>${client.budget || "N/A"}</div>
        <div style="font-size:0.8rem; color:var(--text-muted)">${client.timeline || "N/A"}</div>
      </td>
      <td>
        <div class="crm-sync-actions">
          <div style="display:flex; flex-direction:column; gap:0.4rem">
            <div style="display:flex; align-items:center; gap:0.4rem">
              <span style="font-size:0.75rem; width:50px; color:var(--text-muted)">Notion:</span>
              ${notionSyncMarkup}
            </div>
            <div style="display:flex; align-items:center; gap:0.4rem">
              <span style="font-size:0.75rem; width:50px; color:var(--text-muted)">Airtable:</span>
              ${airtableSyncMarkup}
            </div>
          </div>
        </div>
      </td>
      <td>
        <div style="display:flex; gap:0.5rem">
          <button class="icon-btn" onclick="openBriefModal('${client.id}')" title="View Brief / Details">
            <i data-lucide="eye"></i>
          </button>
          <button class="icon-btn" onclick="deleteClient('${client.id}')" title="Delete Record" style="border-color:rgba(255,0,0,0.15)">
            <i data-lucide="trash-2" style="color:var(--status-error)"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  
  lucide.createIcons();
}

// RENDER RECENT DASHBOARD
function renderRecentDashboard() {
  const tbody = document.getElementById("dashboard-recent-tbody");
  tbody.innerHTML = "";
  
  if (state.clients.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">No clients onboarded yet. Proceed to 'Onboard Client' tab.</td>
      </tr>
    `;
    return;
  }
  
  // Show top 4 recent
  const recent = state.clients.slice(0, 4);
  recent.forEach(client => {
    const tr = document.createElement("tr");
    
    let statusText = "Draft";
    let badgeClass = "badge-draft";
    if ((client.syncStatus.notion && client.syncStatus.notion.synced) || 
        (client.syncStatus.airtable && client.syncStatus.airtable.synced)) {
      statusText = "Synced";
      badgeClass = "badge-synced";
    }

    tr.innerHTML = `
      <td><strong>${client.companyName}</strong></td>
      <td>${client.clientName}</td>
      <td>${client.projectType || "General Consulting"}</td>
      <td>${client.budget || "N/A"}</td>
      <td><span class="badge ${badgeClass}">${statusText}</span></td>
    `;
    tbody.appendChild(tr);
  });
}

// UPDATE DASHBOARD METRICS
function updateMetrics() {
  const clientsCount = state.clients.length;
  let notionSynced = 0;
  let airtableSynced = 0;
  
  state.clients.forEach(c => {
    if (c.syncStatus.notion && c.syncStatus.notion.synced) notionSynced++;
    if (c.syncStatus.airtable && c.syncStatus.airtable.synced) airtableSynced++;
  });
  
  document.getElementById("metric-clients-count").textContent = clientsCount;
  document.getElementById("metric-notion-count").textContent = notionSynced;
  document.getElementById("metric-airtable-count").textContent = airtableSynced;
  
  // Calculate hours saved: 2.5 hours saved per onboarding intake
  const hoursSaved = (clientsCount * 2.5).toFixed(1);
  document.getElementById("metric-hours-saved").textContent = hoursSaved;
}

// SYNC HANDLER (TO NOTION & AIRTABLE)
async function syncClient(clientId, target, buttonEl) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  
  // Disable button and add loading class
  const originalHtml = buttonEl.innerHTML;
  buttonEl.disabled = true;
  buttonEl.innerHTML = `<i data-lucide="loader" class="animate-spin" style="width:12px; height:12px"></i>`;
  lucide.createIcons();
  
  try {
    if (target === "notion") {
      if (!state.settings.notionToken || !state.settings.notionDbId) {
        alert("Please set your Notion token and Database ID in the Integration Settings tab first.");
        throw new Error("Credentials missing.");
      }
      
      const payload = {
        token: state.settings.notionToken,
        databaseId: state.settings.notionDbId,
        clientData: client,
        brief: client.brief
      };
      
      const response = await fetch("/api/sync-notion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed syncing to Notion.");
      }
      
      const resData = await response.json();
      client.syncStatus.notion = {
        synced: true,
        url: resData.url
      };
      
    } else if (target === "airtable") {
      if (!state.settings.airtableToken || !state.settings.airtableBaseId || !state.settings.airtableTableName) {
        alert("Please set your Airtable Personal Access Token, Base ID, and Table Name in the Integration Settings tab first.");
        throw new Error("Credentials missing.");
      }
      
      const payload = {
        token: state.settings.airtableToken,
        baseId: state.settings.airtableBaseId,
        tableName: state.settings.airtableTableName,
        clientData: client,
        brief: client.brief
      };
      
      const response = await fetch("/api/sync-airtable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed syncing to Airtable.");
      }
      
      const resData = await response.json();
      client.syncStatus.airtable = {
        synced: true,
        url: resData.url
      };
    }
    
    // Save to local storage
    saveClients();
    renderCRMTable();
    updateMetrics();
    
  } catch (err) {
    console.error(err);
    alert(`Sync Error: ${err.message}`);
    // Restore button
    buttonEl.disabled = false;
    buttonEl.innerHTML = originalHtml;
    lucide.createIcons();
  }
}

// DELETE CLIENT
function deleteClient(clientId) {
  if (confirm("Are you sure you want to delete this client record?")) {
    state.clients = state.clients.filter(c => c.id !== clientId);
    saveClients();
    renderCRMTable();
    updateMetrics();
  }
}

// MODAL BRIEF VIEW MANAGER
let activeModalClientId = null;
let activeModalTab = "brief";

function openBriefModal(clientId) {
  const client = state.clients.find(c => c.id === clientId);
  if (!client) return;
  
  activeModalClientId = clientId;
  activeModalTab = "brief";
  
  document.getElementById("modal-company-title").textContent = client.companyName;
  document.getElementById("modal-brief-content").value = client.brief;
  
  // Fill profile details
  document.getElementById("p-client").textContent = client.clientName || "N/A";
  document.getElementById("p-type").textContent = client.projectType || "General Consulting";
  document.getElementById("p-email").textContent = client.email || "N/A";
  document.getElementById("p-phone").textContent = client.phone || "N/A";
  document.getElementById("p-budget").textContent = client.budget || "N/A";
  document.getElementById("p-timeline").textContent = client.timeline || "N/A";
  
  // Fill lists
  const pains = document.getElementById("p-pains");
  pains.innerHTML = "";
  (client.painPoints || []).forEach(p => pains.innerHTML += `<li>${p}</li>`);
  if ((client.painPoints || []).length === 0) pains.innerHTML = "<li>None</li>";
  
  const reqs = document.getElementById("p-reqs");
  reqs.innerHTML = "";
  (client.requirements || []).forEach(r => reqs.innerHTML += `<li>${r}</li>`);
  if ((client.requirements || []).length === 0) reqs.innerHTML = "<li>None</li>";
  
  const missing = document.getElementById("p-missing");
  missing.innerHTML = "";
  (client.missingInfo || []).forEach(m => missing.innerHTML += `<li>${m}</li>`);
  if ((client.missingInfo || []).length === 0) missing.innerHTML = "<li>None</li>";
  
  // Reset tabs
  switchModalTab("brief");
  
  // Open modal
  document.getElementById("brief-modal").classList.add("active");
  lucide.createIcons();
}

function closeBriefModal() {
  document.getElementById("brief-modal").classList.remove("active");
  activeModalClientId = null;
}

function switchModalTab(tab) {
  activeModalTab = tab;
  
  document.getElementById("modal-tab-brief-btn").classList.remove("active");
  document.getElementById("modal-tab-profile-btn").classList.remove("active");
  document.getElementById(`modal-tab-${tab}-btn`).classList.add("active");
  
  document.getElementById("modal-tab-brief").classList.remove("active");
  document.getElementById("modal-tab-profile").classList.remove("active");
  document.getElementById(`modal-tab-${tab}`).classList.add("active");
}

function copyModalBrief() {
  const briefText = document.getElementById("modal-brief-content").value;
  navigator.clipboard.writeText(briefText);
  alert("Brief copied to clipboard!");
}

// UTILITIES
function copyBriefToClipboard() {
  const briefText = document.getElementById("review-brief").value;
  const icon = document.getElementById("brief-copy-icon");
  
  navigator.clipboard.writeText(briefText).then(() => {
    icon.setAttribute("data-lucide", "check");
    lucide.createIcons();
    setTimeout(() => {
      icon.setAttribute("data-lucide", "copy");
      lucide.createIcons();
    }, 2000);
  });
}

function exportCRMBackup() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.clients, null, 2));
  const dlAnchor = document.createElement("a");
  dlAnchor.setAttribute("href", dataStr);
  dlAnchor.setAttribute("download", `clurto_crm_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(dlAnchor);
  dlAnchor.click();
  dlAnchor.remove();
}

// CONNECTION TESTS
async function testNvidiaConnection() {
  const statusEl = document.getElementById("test-nvidia-result");
  const iconEl = document.getElementById("btn-test-nvidia-icon");
  const userKey = document.getElementById("settings-nvidia-key").value.trim();
  
  statusEl.classList.remove("hidden", "badge-success", "badge-error");
  statusEl.classList.add("badge-pending");
  statusEl.textContent = "Testing...";
  iconEl.classList.add("animate-spin");
  
  try {
    const headers = {};
    if (userKey) {
      headers["Authorization"] = `Bearer ${userKey}`;
    }
    
    const response = await fetch("/api/nvidia", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body: JSON.stringify({
        model: "mistralai/mistral-large-3-675b-instruct-2512",
        messages: [{ role: "user", content: "Say 'Hello' in 1 word." }],
        max_tokens: 10,
        temperature: 0.1
      })
    });
    
    if (!response.ok) throw new Error("Verification failed.");
    
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-success");
    statusEl.textContent = "Connected";
  } catch (err) {
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-error");
    statusEl.textContent = "Error";
  } finally {
    iconEl.classList.remove("animate-spin");
  }
}

async function testNotionConnection() {
  const statusEl = document.getElementById("test-notion-result");
  const iconEl = document.getElementById("btn-test-notion-icon");
  const token = document.getElementById("settings-notion-token").value.trim();
  const databaseId = document.getElementById("settings-notion-db").value.trim();
  
  if (!token || !databaseId) {
    alert("Please enter Notion Token and Database ID first.");
    return;
  }
  
  statusEl.classList.remove("hidden", "badge-success", "badge-error");
  statusEl.classList.add("badge-pending");
  statusEl.textContent = "Testing...";
  iconEl.classList.add("animate-spin");
  
  try {
    // Send a mock sync request with missing/dummy info. Notion API will evaluate database existence
    const response = await fetch("/api/sync-notion", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        databaseId,
        clientData: { companyName: "Connection Test Connection" },
        brief: "# Connection Test Brief"
      })
    });
    
    if (!response.ok) throw new Error("Verification failed.");
    
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-success");
    statusEl.textContent = "Connected";
  } catch (err) {
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-error");
    statusEl.textContent = "Error";
  } finally {
    iconEl.classList.remove("animate-spin");
  }
}

async function testAirtableConnection() {
  const statusEl = document.getElementById("test-airtable-result");
  const iconEl = document.getElementById("btn-test-airtable-icon");
  const token = document.getElementById("settings-airtable-token").value.trim();
  const baseId = document.getElementById("settings-airtable-base").value.trim();
  const tableName = document.getElementById("settings-airtable-table").value.trim();
  
  if (!token || !baseId || !tableName) {
    alert("Please enter Airtable Token, Base ID, and Table Name first.");
    return;
  }
  
  statusEl.classList.remove("hidden", "badge-success", "badge-error");
  statusEl.classList.add("badge-pending");
  statusEl.textContent = "Testing...";
  iconEl.classList.add("animate-spin");
  
  try {
    const response = await fetch("/api/sync-airtable", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token,
        baseId,
        tableName,
        clientData: { companyName: "Connection Test Connection" },
        brief: "# Connection Test Brief"
      })
    });
    
    if (!response.ok) throw new Error("Verification failed.");
    
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-success");
    statusEl.textContent = "Connected";
  } catch (err) {
    statusEl.classList.remove("badge-pending");
    statusEl.classList.add("badge-error");
    statusEl.textContent = "Error";
  } finally {
    iconEl.classList.remove("animate-spin");
  }
}
