// REEVA | community.js — prendas publicadas por diseñadores y buscador de personas y bocetos.
// Todo lo que viene de Firestore es contenido de usuarios: textContent o escHtml().
import { db } from "./firebase.js";
import { collection, query, where, getDocs, orderBy, limit } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const safeImage = s => typeof s === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s) ? s : "";
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const millis = d => d.createdAt?.toMillis?.() || 0;

async function loadPieces() {
  try {
    const snap = await getDocs(query(collection(db, "designs"), where("published", "==", true)));
    snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .filter(d => typeof d.name === "string" && safeImage(d.image) && Number.isFinite(Number(d.price)))
      .sort((a, b) => millis(b) - millis(a))
      .forEach(d => PRODUCTS.push({
        id: "d-" + d.id,
        name: d.name.slice(0, 100),
        price: Math.min(10000, Math.max(0, Number(d.price))),
        cat: ["Upcycled Clothing", "Eco Accessories", "Sustainable Fashion"].includes(d.category) ? d.category : "Upcycled Clothing",
        size: "One of a kind",
        isNew: Date.now() - millis(d) < 14 * 864e5,
        data: safeImage(d.image),
        story: String(d.desc || "A unique piece made from reused materials.").slice(0, 1000),
        made: "reused materials",
        designer: String(d.ownerName || "a REEVA designer").slice(0, 60),
        ownerUid: String(d.ownerUid || "")
      }));
    window.syncBag?.();
    document.dispatchEvent(new CustomEvent("reeva:products"));
  } catch (error) {
    console.error("Could not load designer pieces:", error);
  }
}
loadPieces();

/* ---------- Buscador de diseñadores, miembros y bocetos (solo en Marketplace) ---------- */
const box = document.getElementById("people");
if (box) {
  const input = document.getElementById("q");
  const chips = document.getElementById("peopleChips");
  let filter = "", accounts = null, sketches = null, token = 0, timer;

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  };
  const card = (tag, image, title, sub) => {
    const n = el(tag, "person");
    const pic = el("span", "person__pic", image ? undefined : (title[0] || "?").toUpperCase());
    if (image) { const img = el("img"); img.src = image; img.alt = ""; pic.append(img); }
    const info = el("span");
    info.append(el("b", "", title), el("small", "", sub));
    n.append(pic, info);
    return n;
  };
  function openSketch(s) {
    const d = el("dialog", "sketch-view");
    const img = el("img"); img.src = safeImage(s.image); img.alt = "";
    const close = el("button", "btn", "Close"); close.type = "button";
    close.onclick = () => d.close();
    d.append(img, el("h3", "", s.title.slice(0, 100)), el("small", "", "By " + String(s.ownerName || "a REEVA member").slice(0, 60)),
      el("p", "", String(s.note || "").slice(0, 1000)), close);
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
  }

  async function search() {
    const term = norm(input.value), current = ++token;
    if (!term && !filter) return box.replaceChildren();
    const results = [];
    try {
      if (filter !== "sketches") {
        accounts ||= (await getDocs(query(collection(db, "publicProfiles"), orderBy("nameLower"), limit(100)))).docs.map(d => d.data());
        accounts.filter(a => /^[A-Za-z0-9]{1,40}$/.test(String(a.uid)) && (!filter || a.role === filter) &&
          (norm(a.name).includes(term) || norm(a.studio).includes(term)))
          .slice(0, 24).forEach(a => {
            const n = card("a", safeImage(a.thumb), String(a.name),
              (a.role === "designer" ? "Designer" : "Member") + (a.studio ? " · " + a.studio : ""));
            n.href = "u.html?u=" + encodeURIComponent(a.uid);
            results.push(n);
          });
      }
      if (filter === "sketches" || !filter) {
        if (window.reevaUser?.role === "designer") {
          sketches ||= (await getDocs(query(collection(db, "sketches"), where("shared", "==", true)))).docs
            .map(d => d.data()).filter(s => safeImage(s.image) && typeof s.title === "string");
          sketches.filter(s => norm(s.title + " " + s.note + " " + s.ownerName).includes(term))
            .slice(0, 24).forEach(s => {
              const n = card("button", safeImage(s.image), s.title.slice(0, 100), "Sketch by " + (s.ownerName || "a member"));
              n.type = "button";
              n.onclick = () => openSketch(s);
              results.push(n);
            });
        } else if (filter === "sketches") {
          results.push(el("p", "people__hint", "Client sketches are only visible to designer accounts. Log in as a designer to see them."));
        }
      }
    } catch (error) {
      console.error("Search failed:", error);
      results.push(el("p", "people__hint", "We could not load results right now. Please try again."));
    }
    if (current !== token) return;
    if (!results.length && filter) results.push(el("p", "people__hint", "No results yet."));
    box.replaceChildren(...results);
  }

  input.addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(search, 300); });
  chips.addEventListener("click", e => {
    const b = e.target.closest("[data-people]");
    if (!b) return;
    filter = filter === b.dataset.people ? "" : b.dataset.people;
    chips.querySelectorAll(".chip").forEach(c => c.classList.toggle("on", c.dataset.people === filter));
    search();
  });
  document.addEventListener("reeva:user", () => { sketches = null; search(); });
}
