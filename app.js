const STORAGE_KEY = "estatepilot-state-v1";

const starterListings = [
  {
    id: "P-1001",
    title: "Green View Apartment",
    description: "Quiet 3-room apartment with balcony, elevator, modern kitchen, and fast access to Herastrau Park.",
    price: 178000,
    location: "Bucharest, Aviatiei",
    rooms: 3,
    surface: 82,
    parking: true,
    furnished: true,
    features: ["park", "school", "metro", "balcony", "furnished"],
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-05-01"
  },
  {
    id: "P-1002",
    title: "Family House Near International School",
    description: "Detached house with garden, 4 bedrooms, two parking spaces, and a calm residential street.",
    price: 345000,
    location: "Bucharest, Pipera",
    rooms: 5,
    surface: 168,
    parking: true,
    furnished: false,
    features: ["school", "garden", "parking", "family", "quiet"],
    image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-04-22"
  },
  {
    id: "P-1003",
    title: "Central Studio Investment",
    description: "Efficient furnished studio close to cafes, transit, universities, and short-term rental demand.",
    price: 92000,
    location: "Cluj-Napoca, Central",
    rooms: 1,
    surface: 38,
    parking: false,
    furnished: true,
    features: ["central", "university", "furnished", "investment", "transit"],
    image: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-03-18"
  },
  {
    id: "P-1004",
    title: "Lakefront Penthouse",
    description: "Premium 4-room penthouse with terrace, lake view, underground parking, and concierge access.",
    price: 510000,
    location: "Bucharest, Floreasca",
    rooms: 4,
    surface: 132,
    parking: true,
    furnished: true,
    features: ["lake", "terrace", "parking", "premium", "mall"],
    image: "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-05-10"
  },
  {
    id: "P-1005",
    title: "Sunny Brasov Duplex",
    description: "Mountain-facing duplex with warm interiors, two baths, parking, and quick route to schools.",
    price: 214000,
    location: "Brasov, Tractorul",
    rooms: 4,
    surface: 116,
    parking: true,
    furnished: false,
    features: ["mountain", "school", "parking", "duplex", "quiet"],
    image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-02-09"
  },
  {
    id: "P-1006",
    title: "Timisoara Tech Hub Flat",
    description: "Two-bedroom apartment near office campuses, tram lines, grocery stores, and fitness clubs.",
    price: 141000,
    location: "Timisoara, Iulius Town",
    rooms: 2,
    surface: 64,
    parking: false,
    furnished: true,
    features: ["mall", "office", "tram", "furnished", "fitness"],
    image: "https://images.unsplash.com/photo-1617103996702-96ff29b1c467?auto=format&fit=crop&w=1100&q=80",
    submittedAt: "2026-05-14"
  }
];

const defaultState = {
  user: {
    name: "Alex Buyer",
    stage: "searching",
    language: "en",
    tokens: 120,
    preferences: {
      location: "Bucharest",
      budget: 190000,
      rooms: 3,
      features: ["park", "school"],
      disliked: []
    },
    savedListings: []
  },
  listings: starterListings,
  chat: [],
  notifications: [
    { title: "Profile ready", body: "Maya has enough detail to start a first match batch." }
  ]
};

let state = loadState();
let recognition = null;
let isListening = false;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const viewTitles = {
  buy: "Find the next home with an AI that remembers.",
  list: "Publish a property into the buyer matching database.",
  dashboard: "Your profile, memory, notifications, and chat context.",
  architecture: "A clear production path for the full platform."
};

const suggestions = {
  en: [
    "Find a 3-room apartment near a park under €180,000",
    "I need a family house close to international schools",
    "Show me central investment studios",
    "Refine results with parking and furnished only"
  ],
  ro: [
    "Cauta un apartament cu 3 camere langa parc sub €180.000",
    "Vreau o casa de familie aproape de scoli internationale",
    "Arata-mi garsoniere centrale pentru investitie",
    "Rafineaza cu parcare si mobilat"
  ]
};

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return structuredClone(defaultState);
  try {
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(defaultState),
      ...parsed,
      user: { ...structuredClone(defaultState.user), ...parsed.user },
      listings: parsed.listings?.length ? parsed.listings : starterListings
    };
  } catch {
    return structuredClone(defaultState);
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(value);
}

function setView(view) {
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view));
  $$(".view").forEach((panel) => panel.classList.remove("active"));
  $(`#${view}View`).classList.add("active");
  $("#viewTitle").textContent = viewTitles[view];
}

function renderPromptSuggestions() {
  const wrap = $("#promptSuggestions");
  wrap.innerHTML = "";
  suggestions[state.user.language].forEach((text) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "prompt-chip";
    button.textContent = text;
    button.addEventListener("click", () => {
      $("#messageInput").value = text;
      $("#messageInput").focus();
    });
    wrap.append(button);
  });
}

function renderChat() {
  const chat = $("#chatWindow");
  chat.innerHTML = "";
  if (!state.chat.length) {
    addMessage(
      "assistant",
      state.user.language === "ro"
        ? "Salut, sunt Maya. Spune-mi bugetul, zona, numarul de camere si ce conteaza in jurul locuintei."
        : "Hi, I am Maya. Tell me budget, area, rooms, and what matters around the home. I will return the 3 best matches."
    );
    return;
  }

  state.chat.slice(-16).forEach((entry) => {
    const div = document.createElement("div");
    div.className = `message ${entry.role}`;
    div.textContent = entry.content;
    chat.append(div);
  });
  chat.scrollTop = chat.scrollHeight;
}

function addMessage(role, content, persist = true) {
  if (persist) {
    state.chat.push({ role, content, at: new Date().toISOString() });
    saveState();
  }
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.textContent = content;
  $("#chatWindow").append(div);
  $("#chatWindow").scrollTop = $("#chatWindow").scrollHeight;
  renderHistory();
}

function parsePreferences(text) {
  const lower = text.toLowerCase();
  const prefs = state.user.preferences;
  const priceMatch =
    lower.match(/(?:under|sub|below|max|budget)\s*(?:€|eur|euro)?\s*([0-9.,]+)/i) ||
    lower.match(/(?:€|eur|euro)\s*([0-9.,]+)/i) ||
    lower.match(/([0-9.,]+)\s*(?:€|eur|euro)/i);
  const roomMatch = lower.match(/(\d+)\s*(?:room|rooms|camere|bedroom|bedrooms)/i);
  const knownLocations = ["bucharest", "bucuresti", "cluj", "cluj-napoca", "timisoara", "brasov", "pipera", "aviatiei", "floreasca"];
  const featureWords = ["park", "parks", "parc", "school", "scoala", "schools", "parking", "parcare", "furnished", "mobilat", "balcony", "garden", "terrace", "mall", "metro", "central", "investment"];

  if (priceMatch) {
    const normalized = Number(priceMatch[1].replace(/\./g, "").replace(",", ""));
    if (normalized > 1000) prefs.budget = normalized;
  }

  if (roomMatch) prefs.rooms = Number(roomMatch[1]);

  knownLocations.forEach((location) => {
    if (lower.includes(location)) {
      prefs.location = location === "bucuresti" ? "Bucharest" : titleCase(location);
    }
  });

  featureWords.forEach((word) => {
    if (lower.includes(word)) {
      const normalized = translateFeature(word);
      if (!prefs.features.includes(normalized)) prefs.features.push(normalized);
    }
  });

  if (lower.includes("family")) state.user.stage = "deciding";
  if (lower.includes("investment")) state.user.stage = "lead";
  saveState();
}

function titleCase(value) {
  return value
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("-");
}

function translateFeature(word) {
  const map = { parks: "park", parc: "park", scoala: "school", schools: "school", parcare: "parking", mobilat: "furnished" };
  return map[word] || word;
}

function scoreListing(listing) {
  const prefs = state.user.preferences;
  let score = 0;
  const location = listing.location.toLowerCase();

  if (prefs.location && location.includes(prefs.location.toLowerCase().split(",")[0])) score += 35;
  if (listing.price <= prefs.budget) score += 24;
  if (listing.rooms >= prefs.rooms) score += 16;
  prefs.features.forEach((feature) => {
    if (listing.features.includes(feature)) score += 7;
  });
  if (prefs.disliked.includes(listing.id)) score -= 40;
  if (state.user.savedListings.includes(listing.id)) score += 8;

  const distancePenalty = Math.max(0, listing.price - prefs.budget) / 12000;
  return Math.round(score - distancePenalty);
}

function getTopMatches() {
  return [...state.listings]
    .map((listing) => ({ ...listing, score: scoreListing(listing) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

function assistantReply() {
  const matches = getTopMatches();
  const names = matches.map((item, index) => `${index + 1}. ${item.title} (${formatCurrency(item.price)}, ${item.location})`).join(" ");
  const prefix =
    state.user.language === "ro"
      ? "Am actualizat memoria ta si am cautat cele mai bune 3 potriviri:"
      : "I updated your memory and searched the 3 best matches:";
  const suffix =
    state.user.language === "ro"
      ? " Spune-mi ce iti place sau ce vrei sa schimb."
      : " Tell me what you like or what I should refine.";
  return `${prefix} ${names}.${suffix}`;
}

function spendToken(amount = 4) {
  state.user.tokens = Math.max(0, state.user.tokens - amount);
  if (state.user.tokens <= 12) {
    pushNotification("Token balance low", "Recharge soon to keep voice and LLM interactions active.");
  }
  saveState();
}

function pushNotification(title, body) {
  state.notifications.unshift({ title, body, at: new Date().toISOString() });
  state.notifications = state.notifications.slice(0, 8);
  saveState();
  renderNotifications();
}

function handleMessage(text) {
  if (!text.trim()) return;
  if (state.user.tokens <= 0) {
    addMessage("assistant", "Your token balance is empty. Recharge to continue AI matching.");
    return;
  }
  addMessage("user", text.trim());
  parsePreferences(text);
  spendToken(isListening ? 8 : 4);
  renderProfile();
  renderListings();
  setTimeout(() => {
    addMessage("assistant", assistantReply());
    pushNotification("Search complete", "Maya analyzed your feedback and prepared a fresh batch of 3 properties.");
  }, 280);
}

function renderListings() {
  renderPropertyGrid("#suggestedGrid", getTopMatches());
  const location = $("#filterLocation").value.toLowerCase();
  const budget = Number($("#filterBudget").value || Infinity);
  const rooms = Number($("#filterRooms").value || 0);
  const filtered = state.listings.filter((listing) => {
    return (
      (!location || listing.location.toLowerCase().includes(location)) &&
      listing.price <= budget &&
      listing.rooms >= rooms
    );
  });
  renderPropertyGrid("#allListingsGrid", filtered);
}

function renderPropertyGrid(selector, listings) {
  const grid = $(selector);
  const template = $("#propertyCardTemplate");
  grid.innerHTML = "";

  listings.forEach((listing) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".property-image").style.backgroundImage = `url("${listing.image}")`;
    node.querySelector("h3").textContent = listing.title;
    node.querySelector(".property-location").textContent = `${listing.location} • ${formatCurrency(listing.price)}`;
    node.querySelector(".property-description").textContent = listing.description;
    node.querySelector(".map-link").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(listing.location)}`;
    node.querySelector(".save-button").textContent = state.user.savedListings.includes(listing.id) ? "♥" : "♡";
    node.querySelector(".save-button").addEventListener("click", () => toggleSave(listing.id));
    node.querySelector(".feedback-good").addEventListener("click", () => markGoodFit(listing));
    node.querySelector(".feedback-bad").addEventListener("click", () => refineAway(listing));

    const meta = node.querySelector(".property-meta");
    [
      `${listing.rooms} rooms`,
      `${listing.surface} sqm`,
      listing.parking ? "parking" : "no parking",
      ...listing.features.slice(0, 3)
    ].forEach((item) => {
      const pill = document.createElement("span");
      pill.textContent = item;
      meta.append(pill);
    });
    grid.append(node);
  });
}

function toggleSave(id) {
  const saved = state.user.savedListings;
  state.user.savedListings = saved.includes(id) ? saved.filter((item) => item !== id) : [...saved, id];
  saveState();
  renderListings();
  renderProfile();
}

function markGoodFit(listing) {
  state.user.stage = "deciding";
  if (!state.user.savedListings.includes(listing.id)) {
    state.user.savedListings.push(listing.id);
    saveState();
    renderListings();
    renderProfile();
  }
  addMessage("assistant", `Great, I saved ${listing.title}. I will prioritize similar listings and help compare surroundings.`);
  pushNotification("Feedback analyzed", `${listing.title} was marked as a strong fit.`);
}

function refineAway(listing) {
  if (!state.user.preferences.disliked.includes(listing.id)) {
    state.user.preferences.disliked.push(listing.id);
  }
  addMessage("user", `Refine away from ${listing.title}`);
  spendToken(2);
  renderListings();
  addMessage("assistant", assistantReply());
  pushNotification("Results refined", "The next batch avoids that listing and similar weak signals.");
}

function renderProfile() {
  $("#userName").textContent = state.user.name;
  $("#avatar").textContent = state.user.name.charAt(0).toUpperCase();
  $("#userStage").textContent = `Stage: ${state.user.stage}`;
  $("#tokenCount").textContent = state.user.tokens;
  $("#languageSelect").value = state.user.language;

  const prefs = state.user.preferences;
  const items = [
    ["Location", prefs.location || "Not set"],
    ["Budget", prefs.budget ? formatCurrency(prefs.budget) : "Not set"],
    ["Rooms", `${prefs.rooms}+`],
    ["Features", prefs.features.join(", ") || "Not set"],
    ["Saved listings", String(state.user.savedListings.length)],
    ["Funnel stage", state.user.stage]
  ];
  $("#memoryList").innerHTML = items
    .map(([title, body]) => `<div class="memory-item"><strong>${title}</strong><span>${body}</span></div>`)
    .join("");
}

function renderNotifications() {
  $("#notifications").innerHTML = state.notifications
    .map((item) => `<div class="notification"><strong>${item.title}</strong><span>${item.body}</span></div>`)
    .join("");
}

function renderHistory() {
  $("#historyList").innerHTML = state.chat
    .slice(-8)
    .reverse()
    .map((entry) => `<div class="history-item"><strong>${entry.role}</strong><p>${entry.content}</p></div>`)
    .join("");
}

function setupVoice() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    $("#voiceStatus").textContent = "Voice unavailable";
    $("#micButton").disabled = true;
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = state.user.language === "ro" ? "ro-RO" : "en-US";
  recognition.addEventListener("start", () => {
    isListening = true;
    $("#voiceStatus").textContent = "Listening";
    $("#micButton").textContent = "■";
  });
  recognition.addEventListener("end", () => {
    isListening = false;
    $("#voiceStatus").textContent = "Text ready";
    $("#micButton").textContent = "◉";
  });
  recognition.addEventListener("result", (event) => {
    const text = event.results[0][0].transcript;
    $("#messageInput").value = text;
    handleMessage(text);
  });
}

function wireEvents() {
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-view-shortcut]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.viewShortcut)));

  $("#chatForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const input = $("#messageInput");
    handleMessage(input.value);
    input.value = "";
  });

  $("#refreshSuggestions").addEventListener("click", () => {
    spendToken(2);
    renderListings();
    addMessage("assistant", assistantReply());
  });

  ["#filterLocation", "#filterBudget", "#filterRooms"].forEach((selector) => {
    $(selector).addEventListener("input", renderListings);
  });
  $("#clearFilters").addEventListener("click", () => {
    $("#filterLocation").value = "";
    $("#filterBudget").value = "";
    $("#filterRooms").value = "";
    renderListings();
  });

  $("#languageSelect").addEventListener("change", (event) => {
    state.user.language = event.target.value;
    saveState();
    renderPromptSuggestions();
    setupVoice();
  });

  $("#googleLogin").addEventListener("click", () => {
    const name = prompt("Google profile name", state.user.name);
    if (!name) return;
    state.user.name = name.trim();
    pushNotification("Signed in", "Google login is mocked locally in this prototype; production uses OAuth.");
    renderProfile();
  });

  $("#buyTokens").addEventListener("click", () => {
    state.user.tokens += 100;
    pushNotification("Tokens recharged", "100 demo tokens were added to your balance.");
    renderProfile();
  });

  $("#resetProfile").addEventListener("click", () => {
    state.user.preferences = structuredClone(defaultState.user.preferences);
    state.user.stage = "searching";
    state.user.savedListings = [];
    saveState();
    renderProfile();
    renderListings();
  });

  $("#micButton").addEventListener("click", () => {
    if (!recognition) return;
    if (isListening) recognition.stop();
    else recognition.start();
  });

  $("#listingForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const listing = {
      id: `P-${Date.now().toString().slice(-6)}`,
      title: data.title,
      description: data.description,
      price: Number(data.price),
      location: data.location,
      rooms: Number(data.rooms),
      surface: Number(data.surface),
      parking: data.parking === "yes",
      furnished: data.features.toLowerCase().includes("furnished") || data.features.toLowerCase().includes("mobilat"),
      features: data.features
        .split(",")
        .map((feature) => translateFeature(feature.trim().toLowerCase()))
        .filter(Boolean),
      image: data.image || "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1100&q=80",
      submittedAt: new Date().toISOString().slice(0, 10)
    };
    state.listings.unshift(listing);
    saveState();
    event.currentTarget.reset();
    renderListings();
    pushNotification("Property listed", `${listing.title} is now available for AI matching.`);
    setView("buy");
  });
}

function init() {
  wireEvents();
  renderPromptSuggestions();
  renderChat();
  renderProfile();
  renderNotifications();
  renderHistory();
  renderListings();
  setupVoice();
}

init();
