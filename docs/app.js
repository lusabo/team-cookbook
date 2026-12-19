"use strict";
const $ = (id) => document.getElementById(id),
  form = $("recipe"),
  mode = $("mode"),
  list = $("list");
const fields = [
  "titulo",
  "categoria",
  "requisitos",
  "descricao",
  "passos",
  "referencia",
];
const key = "teamcookbook:" + location.pathname;
const enc = encodeURIComponent;
let base = "",
  token = "",
  user = "",
  file = "",
  sha = "",
  snapshot = {},
  busy = false,
  dirty = false;
const valid = (s) => /^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(s);
const val = (id) => $(id).value.trim();
const status = (s) => ($("status").textContent = s);
const hide = () => {
  form.style.display = "none";
  dirty = false;
  document.querySelector("h1").textContent = "Receitas";
};
const discard = () => !dirty || confirm("Descartar alterações não enviadas?");
function run(fn) {
  return async (e) => {
    e?.preventDefault();
    if (busy) return;
    busy = true;
    document.body.classList.add("busy");
    document.querySelector("main").inert = true;
    $("error").textContent = "";
    try {
      await fn();
    } catch (err) {
      status(err.message);
      $("error").textContent = err.message;
    } finally {
      busy = false;
      document.body.classList.remove("busy");
      document.querySelector("main").inert = false;
    }
  };
}
async function api(path, method = "GET", data) {
  const headers = { Accept: "application/vnd.github+json" };
  if (token) headers.Authorization = "Bearer " + token;
  if (data) headers["Content-Type"] = "application/json";
  const res = await fetch(
    "https://api.github.com" + (path === "/user" ? "" : base) + path,
    {
      method,
      headers,
      cache: "no-store",
      redirect: "error",
      body: JSON.stringify(data),
    },
  );
  const json = await res.json();
  if (!res.ok)
    throw Error(
      "GitHub " +
        res.status +
        " — " +
        json.message +
        " Confira o acesso e a versão publicada.",
    );
  return json;
}
function edit(name = "", hash = "", data = {}) {
  file = name;
  sha = hash;
  snapshot = data;
  dirty = false;
  document.querySelector("h1").textContent = file
    ? "Editar receita"
    : "Nova receita";
  for (const k of fields)
    form.elements[k].value =
      data[k] ?? (k === "categoria" ? "Desenvolvimento" : "");
  form.elements.motivo.value = "";
  mode.value = "pr";
  mode.onchange();
  form.hidden = false;
  form.style.display = "grid";
}
async function load() {
  if (!list.value) {
    hide();
    return;
  }
  const r = await api("/contents/receitas/" + enc(list.value) + "?ref=main");
  const data = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(r.content), (c) => c.charCodeAt(0)),
    ),
  );
  edit(r.name, r.sha, data);
  status("Versão publicada em main · " + r.name);
}
async function refresh() {
  if (!base) throw Error("Teste a conexão primeiro.");
  const last = file;
  hide();
  const rows = await api("/contents/receitas?ref=main");
  list.replaceChildren(new Option("Selecione uma receita", ""));
  for (const f of rows.filter(
    (f) => f.type === "file" && f.name.endsWith(".json"),
  ))
    list.add(new Option(f.name, f.name));
  if (last) list.value = last;
  if (!list.value && list.length > 1) list.selectedIndex = 1;
  await load();
}
function clear() {
  hide();
  base = token = user = file = sha = "";
  list.replaceChildren();
  mode.options[1].disabled = true;
  status("Teste a conexão para carregar os dados.");
}
hide();
try {
  const config = JSON.parse(localStorage.getItem(key) || "{}");
  for (const k of ["owner", "repo", "reviewer", "token"])
    if (config[k]) $(k).value = config[k];
  $("remember").checked = !!config.token;
} catch {}
for (const id of ["owner", "repo", "token"])
  $(id).oninput = () => {
    clear();
    localStorage.removeItem(key);
    $("remember").checked = false;
  };
$("remember").onchange = () => {
  if (!$("remember").checked) localStorage.removeItem(key);
};
$("forget").onclick = () => {
  clear();
  $("token").value = "";
  $("remember").checked = false;
  localStorage.removeItem(key);
  status("Token removido deste navegador.");
};
$("connect").onclick = run(async () => {
  if (!discard()) return;
  clear();
  const owner = val("owner"),
    repo = val("repo"),
    reviewer = val("reviewer");
  if (!valid(owner) || !valid(repo))
    throw Error("Informe um proprietário e um repositório válidos.");
  base = "/repos/" + owner + "/" + repo;
  token = val("token");
  if (token) user = (await api("/user")).login;
  const info = await api(""),
    branch = await api("/branches/main");
  mode.options[1].disabled =
    !user || branch.protected !== false || info.permissions?.push !== true;
  await refresh();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({
        owner,
        repo,
        reviewer,
        token: $("remember").checked ? token : "",
      }),
    );
  } catch {}
  status(
    (user || "Consulta pública") +
      " · " +
      info.full_name +
      " · main · " +
      (info.permissions?.push
        ? "Conta com escrita. O GitHub verifica o token em cada operação."
        : "Acesso de leitura."),
  );
  document.querySelector("details").open = false;
});
$("refresh").onclick = run(async () => {
  if (discard()) await refresh();
});
list.onchange = run(async () => {
  if (!discard()) {
    list.value = file;
    return;
  }
  hide();
  await load();
});
$("new").onclick = run(() => {
  if (!base || !list.length) throw Error("Teste a conexão primeiro.");
  if (discard()) {
    list.value = "";
    edit();
  }
});
form.onreset = (e) => {
  e.preventDefault();
  if (discard()) edit(file, sha, snapshot);
};
form.oninput = () => (dirty = true);
mode.onchange = () => {
  const direct = mode.value === "direct";
  form.querySelector("button.primary").textContent = direct
    ? "Gravar na main"
    : "Enviar para revisão";
  form.querySelector(".note").textContent = direct
    ? "Publicação imediata. A validação no GitHub ocorrerá depois do commit."
    : "A versão publicada só muda após o merge do Pull Request.";
  form.querySelector("aside h2 + div")?.toggleAttribute("hidden", direct);
};
function encode(s) {
  let b = "";
  for (const n of new TextEncoder().encode(s)) b += String.fromCharCode(n);
  return btoa(b);
}
form.onsubmit = run(async () => {
  if (!user) throw Error("Conecte-se com seu token antes de enviar.");
  const data = Object.fromEntries(
    fields.map((k) => [k, form.elements[k].value.trim()]),
  );
  const motivo = form.elements.motivo.value.trim(),
    reviewer = val("reviewer");
  if (
    data.titulo.length < 5 ||
    data.titulo.length > 100 ||
    data.descricao.length < 20 ||
    !data.passos ||
    !motivo ||
    !data.categoria
  )
    throw Error(
      "Confira título (5 a 100 caracteres), descrição (mínimo 20), categoria, passos e motivo.",
    );
  const slug = data.titulo
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!file && !slug) throw Error("Use letras ou números no título.");
  const name = file || slug + ".json",
    direct = mode.value === "direct";
  if (
    !direct &&
    reviewer &&
    (!valid(reviewer) || reviewer.toLowerCase() === user.toLowerCase())
  )
    throw Error("Escolha outro revisor.");
  const head = await api("/branches/main");
  if (
    direct &&
    (mode.options[1].disabled ||
      head.protected !== false ||
      !confirm("Publicar imediatamente na main, sem revisão?"))
  )
    return;
  const path = "/contents/receitas/" + enc(name);
  const current = (
    await api("/contents/receitas?ref=" + enc(head.commit.sha))
  ).find((f) => f.name === name);
  if ((current?.sha || "") !== sha)
    throw Error(
      "A receita mudou ou já existe. Copie seu texto e recarregue antes de editar.",
    );
  const branch = direct ? "main" : "receita/" + crypto.randomUUID();
  let created = false,
    pr;
  try {
    if (!direct) {
      await api("/git/refs", "POST", {
        ref: "refs/heads/" + branch,
        sha: head.commit.sha,
      });
      created = true;
    }
    const result = await api(path, "PUT", {
      branch,
      message: motivo,
      content: encode(JSON.stringify(data, null, 2) + "\n"),
      ...(sha ? { sha } : {}),
    });
    dirty = false;
    if (direct) {
      edit(name, result.content.sha, data);
      status("Commit realizado na main. Recarregue para atualizar a lista.");
      return;
    }
    pr = await api("/pulls", "POST", {
      title: (file ? "Atualizar " : "Adicionar ") + data.titulo,
      body: motivo,
      head: branch,
      base: "main",
    });
  } catch (e) {
    throw Error(
      e.message +
        (created
          ? " Verifique a branch " + branch + " antes de tentar novamente."
          : ""),
    );
  }
  let msg = "Proposta enviada. A main continua com a versão publicada. ";
  if (reviewer)
    try {
      await api("/pulls/" + pr.number + "/requested_reviewers", "POST", {
        reviewers: [reviewer],
      });
    } catch {
      msg = "PR criado. Solicite a revisão manualmente no GitHub. ";
    }
  hide();
  status(msg);
  const link = document.createElement("a");
  link.textContent = "Abrir PR #" + pr.number;
  link.href = "https://github.com/" + base.slice(7) + "/pull/" + pr.number;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  $("status").append(link);
  $("status").scrollIntoView();
});
