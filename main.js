import OBR, { buildLabel } from "@owlbear-rodeo/sdk";
import "./style.css";

const ID = "com.marcadoresdnd.portugues";
const KEY = `${ID}/data`;
const LABEL_KEY = `${ID}/label`;
const CONDITIONS = [
  ["blinded", "Cego", "🙈"], ["charmed", "Enfeitiçado", "💗"],
  ["deafened", "Surdo", "🔇"], ["frightened", "Amedrontado", "😨"],
  ["grappled", "Agarrado", "✊"], ["incapacitated", "Incapacitado", "🌀"],
  ["invisible", "Invisível", "👻"], ["paralyzed", "Paralisado", "🧊"],
  ["petrified", "Petrificado", "🪨"], ["poisoned", "Envenenado", "☠️"],
  ["prone", "Caído", "⬇️"], ["restrained", "Contido", "⛓️"],
  ["stunned", "Atordoado", "💫"], ["unconscious", "Inconsciente", "💤"],
  ["concentrating", "Concentração", "🔆"]
];
const RESOURCES = [
  ["inspiration", "Inspiração", "🌟"],
  ["heroic", "Inspiração Heroica", "🏅"]
];

let selectedIds = [];
let selectedItems = [];

const $ = (id) => document.getElementById(id);
const status = (message) => { $("status").textContent = message; };

function readData(item) {
  return item?.metadata?.[KEY] ?? { conditions: [], exhaustion: 0, inspiration: false, heroic: false };
}

function displayText(data) {
  const pieces = [];
  for (const [key, , icon] of CONDITIONS) if (data.conditions.includes(key)) pieces.push(icon);
  if (data.inspiration) pieces.push("🌟");
  if (data.heroic) pieces.push("🏅");
  if (data.exhaustion > 0) pieces.push(`EX${data.exhaustion}`);
  return pieces.join(" ");
}

async function redrawTokenLabel(item, data) {
  const all = await OBR.scene.items.getItemAttachments([item.id]);
  const old = all.filter((entry) => entry.metadata?.[LABEL_KEY]?.owner === ID);
  if (old.length) await OBR.scene.items.deleteItems(old.map((entry) => entry.id));

  const text = displayText(data);
  if (!text) return;

  const label = buildLabel()
    .plainText(text)
    .fontSize(18)
    .backgroundColor("#171717")
    .backgroundOpacity(0.82)
    .cornerRadius(7)
    .position({ x: item.position.x, y: item.position.y - 34 })
    .attachedTo(item.id)
    .disableHit(true)
    .disableAttachmentBehavior(["ROTATION"])
    .layer("TEXT")
    .metadata({ [LABEL_KEY]: { owner: ID } })
    .build();

  await OBR.scene.items.addItems([label]);
}

async function updateSelected(mutator) {
  if (!selectedIds.length) {
    status("Selecione pelo menos um token na cena.");
    return;
  }
  const current = await OBR.scene.items.getItems(selectedIds);
  for (const item of current) {
    const data = structuredClone(readData(item));
    mutator(data);
    data.conditions = [...new Set(data.conditions)];
    await OBR.scene.items.updateItems([item.id], (items) => {
      items[0].metadata[KEY] = data;
    });
    const refreshed = await OBR.scene.items.getItems([item.id]);
    if (refreshed[0]) await redrawTokenLabel(refreshed[0], data);
  }
  await refresh();
  status(`Marcadores atualizados em ${selectedIds.length} token(s).`);
}

function makeButton(container, key, label, icon, active, callback, extraClass = "") {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `marker ${active ? "active" : ""} ${extraClass}`;
  button.innerHTML = `<span class="marker-icon">${icon}</span><span>${label}</span>`;
  button.setAttribute("aria-pressed", String(active));
  button.addEventListener("click", callback);
  container.append(button);
}

function render(items) {
  const representative = items[0] ? readData(items[0]) : { conditions: [], exhaustion: 0, inspiration: false, heroic: false };
  $("conditions").replaceChildren();
  for (const [key, label, icon] of CONDITIONS) {
    const active = representative.conditions.includes(key);
    makeButton($("conditions"), key, label, icon, active, () => updateSelected((data) => {
      data.conditions = data.conditions.includes(key)
        ? data.conditions.filter((value) => value !== key)
        : [...data.conditions, key];
    }));
  }

  $("resources").replaceChildren();
  for (const [key, label, icon] of RESOURCES) {
    const active = Boolean(representative[key]);
    makeButton($("resources"), key, label, icon, active, () => updateSelected((data) => {
      data[key] = !data[key];
    }));
  }

  $("levels").replaceChildren();
  for (let level = 0; level <= 6; level++) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `level ${representative.exhaustion === level ? "active" : ""}`;
    button.textContent = level === 0 ? "0" : String(level);
    button.title = level === 0 ? "Remover exaustão" : `Exaustão ${level}`;
    button.addEventListener("click", () => updateSelected((data) => { data.exhaustion = level; }));
    $("levels").append(button);
  }
}

async function refresh() {
  selectedIds = (await OBR.player.getSelection()) ?? [];
  selectedItems = selectedIds.length ? await OBR.scene.items.getItems(selectedIds) : [];
  $("selection-count").textContent = selectedItems.length
    ? `${selectedItems.length} token(s) selecionado(s)`
    : "Nenhum token selecionado";
  $("selection-help").textContent = selectedItems.length
    ? "Os botões aplicam a alteração a todos os tokens selecionados."
    : "Selecione um ou mais tokens na cena.";
  render(selectedItems);
}

function setup() {
  OBR.player.onChange(refresh);
  OBR.scene.items.onChange((items) => {
    const selected = new Set(selectedIds);
    const current = items.filter((item) => selected.has(item.id));
    if (current.length) render(current);
  });
  refresh();
}

OBR.onReady(setup);