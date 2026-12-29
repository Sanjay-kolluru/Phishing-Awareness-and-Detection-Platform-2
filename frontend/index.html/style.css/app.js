const $ = (id) => document.getElementById(id);
const say = (text) => ($("status").textContent = text);
const el = (tag, text = "") => Object.assign(document.createElement(tag), { textContent: text });

async function api(path, body) {
  const token = sessionStorage.getItem("token");
  const res = await fetch("/api" + path, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

// Run a task and show any error to the user
async function run(task) {
  try {
    say("");
    await task();
  } catch (err) {
    say(err.message);
  }
}

function onSubmit(id, handler) {
  $(id).addEventListener("submit", (e) => {
    e.preventDefault();
    const form = e.target;
    run(() => handler(Object.fromEntries(new FormData(form)), form));
  });
}

function showView(name) {
  document.querySelectorAll("main section").forEach((s) => (s.hidden = s.id !== name));
  document.querySelectorAll("nav button").forEach((b) =>
    b.dataset.view === name ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current")
  );
  say("");
  if (name === "quiz") run(loadQuiz);
}

async function check(type, body) {
  $("result").hidden = true;
  const { risk, score, reasons } = await api(`/check/${type}`, body);
  $("result").className = risk.toLowerCase();
  $("risk").textContent = `${risk} risk (score ${score})`;
  const list = reasons.length ? reasons : ["No warning signs found. This does not guarantee it is safe."];
  $("reasons").replaceChildren(...list.map((r) => el("li", r)));
  $("result").hidden = false;
}

async function loadQuiz() {
  $("questions").replaceChildren();
  $("quiz-result").replaceChildren();
  $("quiz-submit").hidden = true;
  const questions = await api("/quiz");
  questions.forEach((q) => {
    const box = el("fieldset");
    box.append(el("legend", q.text));
    ["phishing", "genuine"].forEach((value) => {
      const label = el("span");
      const input = Object.assign(el("input"), { type: "radio", name: q.id, value, required: true });
      label.append(input, ` ${value} `);
      box.append(label);
    });
    $("questions").append(box);
  });
  $("quiz-submit").hidden = false;
}

onSubmit("url-form", (body) => check("url", body));
onSubmit("message-form", (body) => check("message", body));

onSubmit("quiz-form", async (values) => {
  const answers = Object.entries(values).map(([id, answer]) => ({ id, answer }));
  const { score, total, results } = await api("/quiz/submit", { answers });
  $("quiz-result").replaceChildren(
    el("h2", `You scored ${score} out of ${total}`),
    ...results.map((r, i) => el("p", `${i + 1}. ${r.correct ? "Correct" : "Wrong"}: ${r.explanation}`))
  );
});

onSubmit("report-form", async (body, form) => {
  await api("/reports", body);
  form.reset();
  say("Report sent. Thank you.");
});

onSubmit("login-form", async (body, form) => {
  const { token } = await api("/auth/login", body);
  sessionStorage.setItem("token", token);
  form.reset();
  say("You are logged in.");
});

onSubmit("register-form", async (body, form) => {
  await api("/auth/register", body);
  form.reset();
  say("Account created. You can now log in.");
});

$("load-reports").addEventListener("click", () =>
  run(async () => {
    const reports = await api("/reports");
    if (!reports.length) say("No reports yet.");
    $("reports").replaceChildren(...reports.map((r) => el("li", `${r.url} ${r.note || ""}`)));
  })
);

$("logout").addEventListener("click", () => {
  sessionStorage.removeItem("token");
  $("reports").replaceChildren();
  $("questions").replaceChildren();
  $("quiz-result").replaceChildren();
  say("You have logged out.");
});

document.querySelectorAll("nav button").forEach((b) => b.addEventListener("click", () => showView(b.dataset.view)));
showView("check");
