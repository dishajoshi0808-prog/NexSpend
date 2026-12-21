/* =========================================
   NEXSPEND - SUPABASE PERSONAL EXPENSE TRACKER

   1. Create a Supabase project.
   2. Run supabase.sql in the SQL Editor.
   3. Paste your project URL and anon/publishable key below.
========================================= */

const SUPABASE_URL = "https://ildxbxryehddlrejuweu.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_oBDbH4iNKtHADHo5cP_Ikg_aCyMxrqT";

const supabaseReady =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR_") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("YOUR_");

const supabaseClient = supabaseReady
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const $ = (id) => document.getElementById(id);
const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN", {
  minimumFractionDigits: 0, maximumFractionDigits: 2
});
const today = () => new Date().toISOString().slice(0, 10);
const monthStart = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};
const currentMonth = () => today().slice(0, 7);

let currentUser = null;
let profile = null;
let expenses = [];
let categoryChart = null;
let toastTimer = null;

function showMessage(element, message, type = "") {
  element.textContent = message;
  element.className = "form-message" + (type ? ` ${type}` : "");
}
function notify(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
function setAuthMode(mode) {
  const login = mode === "login";
  $("login-form").classList.toggle("hidden", !login);
  $("signup-form").classList.toggle("hidden", login);
  $("show-login").classList.toggle("active", login);
  $("show-signup").classList.toggle("active", !login);
  showMessage($("auth-message"), "");
}
function showScreen(screen) {
  $("auth-screen").classList.toggle("hidden", screen !== "auth");
  $("setup-screen").classList.toggle("hidden", screen !== "setup");
  $("app-screen").classList.toggle("hidden", screen !== "app");
}
function setBusy(button, busy, busyText, normalText) {
  button.disabled = busy;
  button.textContent = busy ? busyText : normalText;
}

async function getProfile() {
  const { data, error } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", currentUser.id)
    .maybeSingle();
  if (error) throw error;
  return data;
}
async function loadExpenses() {
  const { data, error } = await supabaseClient
    .from("transactions")
    .select("*")
    .eq("user_id", currentUser.id)
    .eq("type", "expense")
    .order("spent_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  expenses = data || [];
}
function monthExpenses() {
  return expenses.filter(item => item.spent_on && item.spent_on.startsWith(currentMonth()));
}
function expenseTotal(items = monthExpenses()) {
  return items.reduce((sum, item) => sum + Number(item.amount), 0);
}

async function enterAccount(user) {
  currentUser = user;
  try {
    profile = await getProfile();
    if (!profile || !profile.setup_completed) {
      $("setup-name").value = user.user_metadata?.full_name || "";
      showScreen("setup");
      return;
    }
    await loadExpenses();
    openDashboard();
  } catch (error) {
    console.error(error);
    showScreen("auth");
    showMessage($("auth-message"), "Could not load your account data. Check your connection and database setup.", "error");
  }
}

function openDashboard() {
  showScreen("app");
  $("user-name").textContent = profile.full_name || currentUser.email;
  $("welcome-line").textContent = `Welcome back, ${profile.full_name || "there"}! Here's your financial overview.`;
  $("today-label").textContent = new Date().toLocaleDateString("en-IN", {
    weekday: "long", day: "numeric", month: "long"
  }).toUpperCase();
  $("expense-date").value = today();
  $("edit-budget").value = profile.monthly_budget ?? "";
  $("edit-income").value = profile.monthly_income ?? "";
  $("edit-balance").value = profile.starting_balance ?? 0;
  renderAll();
}

function renderDashboard() {
  const spent = expenseTotal();
  const budget = Number(profile.monthly_budget || 0);
  const income = Number(profile.monthly_income || 0);
  const startingBalance = Number(profile.starting_balance || 0);
  const remaining = budget - spent;
  const available = startingBalance + income - spent;
  const percent = budget > 0 ? (spent / budget) * 100 : 0;

  $("total-balance").textContent = money(available);
  $("total-expenses").textContent = money(spent);
  $("monthly-budget").textContent = money(budget);
  $("remaining-budget").textContent = money(remaining);
  $("budget-spent").textContent = money(spent);
  $("budget-total-label").textContent = `of ${money(budget)}`;
  $("expense-period-label").textContent = new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" });

  $("budget-progress").style.width = `${Math.min(percent, 100)}%`;
  $("budget-note").textContent = budget <= 0
    ? "Set a monthly budget to track your progress."
    : percent > 100
      ? `You've exceeded your budget by ${money(Math.abs(remaining))}.`
      : `${percent.toFixed(1)}% of your budget used. ${money(Math.max(remaining, 0))} remaining.`;
}

function createTransactionElement(item, withDelete = false) {
  const row = document.createElement("div");
  row.className = "transaction";

  const details = document.createElement("div");
  const title = document.createElement("h4");
  title.textContent = item.title;
  const date = document.createElement("p");
  const readableDate = new Date(`${item.spent_on}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
  date.textContent = `${item.category} · ${readableDate}`;
  details.append(title, date);

  if (item.note) {
    const note = document.createElement("p");
    note.className = "transaction-note";
    note.textContent = item.note;
    details.appendChild(note);
  }

  const amount = document.createElement("strong");
  amount.textContent = `− ${money(item.amount)}`;
  row.append(details, amount);

  if (withDelete) {
    const actions = document.createElement("div");
    actions.className = "transaction-actions";
    const del = document.createElement("button");
    del.className = "delete-btn";
    del.type = "button";
    del.textContent = "Delete";
    del.addEventListener("click", () => deleteExpense(item.id));
    actions.appendChild(del);
    row.appendChild(actions);
  }
  return row;
}

function renderTransactions() {
  const recent = $("recent-list");
  const all = $("all-transactions");
  recent.innerHTML = "";
  all.innerHTML = "";

  const sorted = [...expenses].sort((a, b) =>
    b.spent_on.localeCompare(a.spent_on) ||
    new Date(b.created_at) - new Date(a.created_at)
  );

  const thisMonth = sorted.filter(item => item.spent_on.startsWith(currentMonth()));
  if (!thisMonth.length) {
    recent.innerHTML = '<p class="empty-message">No expenses recorded this month. Add your first expense to get started.</p>';
  } else {
    thisMonth.slice(0, 5).forEach(item => recent.appendChild(createTransactionElement(item)));
  }

  if (!sorted.length) {
    all.innerHTML = '<p class="empty-message">No transactions yet. Your saved expenses will appear here.</p>';
  } else {
    sorted.forEach(item => all.appendChild(createTransactionElement(item, true)));
  }
}

function renderAnalytics() {
  const totals = {};
  monthExpenses().forEach(item => {
    totals[item.category] = (totals[item.category] || 0) + Number(item.amount);
  });
  const labels = Object.keys(totals);
  const values = Object.values(totals);
  const breakdown = $("category-breakdown");
  breakdown.innerHTML = "";

  if (categoryChart) {
    categoryChart.destroy();
    categoryChart = null;
  }

  if (!labels.length) {
    breakdown.innerHTML = '<p class="empty-message">Add expenses to see your category-wise spending.</p>';
    return;
  }

  labels.forEach((label, index) => {
    const row = document.createElement("div");
    row.className = "category-row";
    const name = document.createElement("span");
    name.textContent = label;
    const amount = document.createElement("strong");
    amount.textContent = money(values[index]);
    row.append(name, amount);
    breakdown.appendChild(row);
  });

  categoryChart = new Chart($("category-chart"), {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: values,
        backgroundColor: ["#B53A4A", "#8B0E1A", "#D77A86", "#54060F", "#A94A58", "#71303A", "#EAD3D6", "#3C030A"],
        borderColor: "#2A0107",
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom", labels: { color: "#EAD3D6", padding: 16, font: { family: "Poppins", size: 11 } } }
      }
    }
  });
}

function renderInsights() {
  const target = $("insights-list");
  target.innerHTML = "";
  const thisMonth = monthExpenses();
  const spent = expenseTotal(thisMonth);
  const budget = Number(profile.monthly_budget || 0);
  const count = thisMonth.length;
  const categories = {};

  thisMonth.forEach(item => categories[item.category] = (categories[item.category] || 0) + Number(item.amount));
  const top = Object.entries(categories).sort((a, b) => b[1] - a[1])[0];

  const insights = [];
  insights.push({
    title: "This month's spending",
    body: count ? `You've recorded ${count} expense${count === 1 ? "" : "s"} totalling ${money(spent)}.` : "No expenses have been recorded this month yet."
  });
  if (budget > 0) {
    const pct = spent / budget * 100;
    insights.push({
      title: "Budget check",
      body: pct <= 100 ? `You've used ${pct.toFixed(1)}% of your budget, with ${money(budget - spent)} remaining.` : `Your recorded spending is ${money(spent - budget)} above your monthly budget.`
    });
  } else {
    insights.push({ title: "Set a budget", body: "Add a monthly budget in the Budgets section to receive budget progress insights." });
  }
  if (top) insights.push({ title: "Highest spending category", body: `${top[0]} is currently your highest recorded category at ${money(top[1])}.` });
  else insights.push({ title: "Category trends", body: "Once you record expenses, your highest spending category will appear here." });

  insights.forEach(insight => {
    const item = document.createElement("div");
    item.className = "insight-item";
    const title = document.createElement("strong");
    title.textContent = insight.title;
    const body = document.createElement("span");
    body.textContent = insight.body;
    item.append(title, body);
    target.appendChild(item);
  });
}

function renderAll() {
  renderDashboard();
  renderTransactions();
  renderAnalytics();
  renderInsights();
}

// AUTH: LOGIN
$("show-login").addEventListener("click", () => setAuthMode("login"));
$("show-signup").addEventListener("click", () => setAuthMode("signup"));

$("login-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient) return showMessage($("auth-message"), "Add your Supabase URL and anon/publishable key in script.js first.", "error");
  const button = $("login-form").querySelector('button[type="submit"]');
  setBusy(button, true, "Logging in...", "Log in");
  showMessage($("auth-message"), "");
  const { data, error } = await supabaseClient.auth.signInWithPassword({
    email: $("login-email").value.trim(),
    password: $("login-password").value
  });
  setBusy(button, false, "Logging in...", "Log in");
  if (error) return showMessage($("auth-message"), error.message, "error");
  await enterAccount(data.user);
});

// AUTH: SIGN UP
$("signup-form").addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabaseClient) return showMessage($("auth-message"), "Add your Supabase URL and anon/publishable key in script.js first.", "error");
  const password = $("signup-password").value;
  if (password !== $("signup-confirm").value) return showMessage($("auth-message"), "Your passwords do not match.", "error");
  const button = $("signup-form").querySelector('button[type="submit"]');
  setBusy(button, true, "Creating account...", "Create account");
  showMessage($("auth-message"), "");
  const { data, error } = await supabaseClient.auth.signUp({
    email: $("signup-email").value.trim(),
    password,
    options: { data: { full_name: $("signup-name").value.trim() } }
  });
  setBusy(button, false, "Creating account...", "Create account");
  if (error) return showMessage($("auth-message"), error.message, "error");

  if (data.session && data.user) {
    await enterAccount(data.user);
  } else {
    showMessage($("auth-message"), "Account created. Check your email to confirm your address, then log in.", "success");
    setAuthMode("login");
    $("login-email").value = $("signup-email").value.trim();
  }
});

// PASSWORD RESET
$("forgot-password").addEventListener("click", async () => {
  if (!supabaseClient) return showMessage($("auth-message"), "Configure Supabase first.", "error");
  const email = $("login-email").value.trim();
  if (!email) return showMessage($("auth-message"), "Enter your email address first.", "error");
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: window.location.origin
  });
  showMessage($("auth-message"), error ? error.message : "Password reset link sent. Check your inbox.", error ? "error" : "success");
});

// FIRST-TIME PROFILE SETUP
$("setup-form").addEventListener("submit", async event => {
  event.preventDefault();
  const name = $("setup-name").value.trim();
  const balance = Number($("setup-balance").value);
  const budget = Number($("setup-budget").value);
  const incomeInput = $("setup-income").value.trim();
  const income = incomeInput === "" ? null : Number(incomeInput);

  if (!name || !Number.isFinite(balance) || balance < 0 || !Number.isFinite(budget) || budget <= 0 ||
      (income !== null && (!Number.isFinite(income) || income < 0))) {
    return showMessage($("setup-message"), "Please enter valid setup details.", "error");
  }

  const button = $("setup-form").querySelector('button[type="submit"]');
  setBusy(button, true, "Saving...", "Save and open dashboard");
  const { data, error } = await supabaseClient.from("profiles").upsert({
    id: currentUser.id,
    full_name: name,
    starting_balance: balance,
    monthly_budget: budget,
    monthly_income: income,
    setup_completed: true
  }).select().single();
  setBusy(button, false, "Saving...", "Save and open dashboard");

  if (error) return showMessage($("setup-message"), error.message, "error");
  profile = data;
  expenses = [];
  openDashboard();
});

// ADD EXPENSE MODAL
function openExpenseModal() {
  $("expense-form").reset();
  $("expense-date").value = today();
  showMessage($("expense-message"), "");
  $("expense-modal").classList.add("open");
  $("expense-modal").setAttribute("aria-hidden", "false");
  $("expense-title").focus();
}
function closeExpenseModal() {
  $("expense-modal").classList.remove("open");
  $("expense-modal").setAttribute("aria-hidden", "true");
}
$("add-expense-btn").addEventListener("click", openExpenseModal);
$("close-modal").addEventListener("click", closeExpenseModal);
$("expense-modal").addEventListener("click", event => {
  if (event.target === $("expense-modal")) closeExpenseModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeExpenseModal();
});

// SAVE EXPENSE TO SUPABASE
$("expense-form").addEventListener("submit", async event => {
  event.preventDefault();
  const title = $("expense-title").value.trim();
  const amount = Number($("expense-amount").value);
  const category = $("expense-category").value;
  const spentOn = $("expense-date").value;
  const note = $("expense-note").value.trim();

  if (!title || !Number.isFinite(amount) || amount <= 0 || !category || !spentOn) {
    return showMessage($("expense-message"), "Please complete all required fields with a valid amount.", "error");
  }

  const button = $("save-expense-btn");
  setBusy(button, true, "Saving...", "Save Expense");
  const { data, error } = await supabaseClient.from("transactions").insert({
    user_id: currentUser.id,
    title,
    amount,
    category,
    spent_on: spentOn,
    note: note || null,
    type: "expense"
  }).select().single();
  setBusy(button, false, "Saving...", "Save Expense");

  if (error) return showMessage($("expense-message"), error.message, "error");
  expenses.push(data);
  renderAll();
  closeExpenseModal();
  notify("Expense saved successfully.");
});

// DELETE EXPENSE
async function deleteExpense(id) {
  if (!window.confirm("Delete this expense? This cannot be undone.")) return;
  const { error } = await supabaseClient.from("transactions").delete().eq("id", id).eq("user_id", currentUser.id);
  if (error) return notify("Could not delete this expense.");
  expenses = expenses.filter(item => item.id !== id);
  renderAll();
  notify("Expense deleted.");
}

// SEARCH TRANSACTIONS
$("transaction-search").addEventListener("input", event => {
  const query = event.target.value.toLowerCase().trim();
  const target = $("all-transactions");
  target.innerHTML = "";
  const matches = [...expenses].filter(item =>
    `${item.title} ${item.category} ${item.note || ""}`.toLowerCase().includes(query)
  ).sort((a, b) => b.spent_on.localeCompare(a.spent_on));
  if (!matches.length) {
    target.innerHTML = '<p class="empty-message">No matching transactions found.</p>';
  } else {
    matches.forEach(item => target.appendChild(createTransactionElement(item, true)));
  }
});

// UPDATE BUDGET PROFILE
$("budget-form").addEventListener("submit", async event => {
  event.preventDefault();
  const budget = Number($("edit-budget").value);
  const balance = Number($("edit-balance").value);
  const incomeRaw = $("edit-income").value.trim();
  const income = incomeRaw === "" ? null : Number(incomeRaw);
  if (!Number.isFinite(budget) || budget <= 0 || !Number.isFinite(balance) || balance < 0 ||
      (income !== null && (!Number.isFinite(income) || income < 0))) {
    return showMessage($("budget-message"), "Please enter valid amounts.", "error");
  }

  const button = $("budget-form").querySelector('button[type="submit"]');
  setBusy(button, true, "Saving...", "Save changes");
  const { data, error } = await supabaseClient.from("profiles").update({
    monthly_budget: budget,
    starting_balance: balance,
    monthly_income: income
  }).eq("id", currentUser.id).select().single();
  setBusy(button, false, "Saving...", "Save changes");
  if (error) return showMessage($("budget-message"), error.message, "error");
  profile = data;
  renderAll();
  showMessage($("budget-message"), "Your settings have been updated.", "success");
});

// NAVIGATION
function navigate(page) {
  const validPages = ["dashboard", "transactions", "budgets", "analytics", "insights"];
  if (!validPages.includes(page)) return;
  validPages.forEach(name => {
    $(`page-${name}`).classList.toggle("hidden", name !== page);
  });
  document.querySelectorAll(".nav-link").forEach(button => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  const titles = {
    dashboard: "Dashboard", transactions: "Transactions", budgets: "Budgets",
    analytics: "Analytics", insights: "Smart Insights"
  };
  $("page-title").textContent = titles[page];
  if (page === "analytics") renderAnalytics();
  if (page === "insights") renderInsights();
}
document.querySelectorAll(".nav-link").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.page));
});
document.querySelectorAll("[data-page-link]").forEach(button => {
  button.addEventListener("click", () => navigate(button.dataset.pageLink));
});

// LOG OUT
$("logout-btn").addEventListener("click", async () => {
  const { error } = await supabaseClient.auth.signOut();
  if (error) return notify("Could not log out. Please try again.");
  currentUser = null;
  profile = null;
  expenses = [];
  showScreen("auth");
  setAuthMode("login");
  $("login-password").value = "";
});

// INITIALISE
(async function init() {
  if (!supabaseReady) {
    showScreen("auth");
    showMessage($("auth-message"), "Setup required: add your Supabase project URL and anon/publishable key in script.js.", "error");
    return;
  }

  const { data: { session } } = await supabaseClient.auth.getSession();
  if (session?.user) {
    await enterAccount(session.user);
  } else {
    showScreen("auth");
  }

  supabaseClient.auth.onAuthStateChange((_event, session) => {
    if (!session) {
      currentUser = null;
      profile = null;
      expenses = [];
      showScreen("auth");
    }
  });
})();
