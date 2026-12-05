// REEVA | public-profile.js — perfil público (u.html?u=ID)
import { db } from "./firebase.js";
import { doc, getDoc, collection, query, where, getDocs } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const main = document.getElementById("content");

/* Everything below comes from other users: it is only ever inserted with textContent / safe attributes */
function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}
const safeImage = (s) => typeof s === "string" && /^data:image\/(jpeg|png|webp);base64,/.test(s) ? s : "";
function safeUrl(value) {
  try {
    const u = new URL(value);
    return /^https?:$/.test(u.protocol) ? u.href : "";
  } catch { return ""; }
}
function showState(html) {
  main.replaceChildren();
  const p = el("p", "state");
  if (html.link) {
    p.append(document.createTextNode(html.text + " "));
    const a = el("a", "", html.link.label);
    a.href = html.link.href;
    p.append(a);
  } else {
    p.textContent = html.text;
  }
  main.append(p);
}

async function init() {
  const uid = new URLSearchParams(location.search).get("u") || "";
  if (!/^[A-Za-z0-9]{6,40}$/.test(uid)) {
    return showState({ text: "This profile link is not valid.", link: { label: "Back to the marketplace", href: "marketplace.html" } });
  }

  let p;
  try {
    const snap = await getDoc(doc(db, "publicProfiles", uid));
    if (!snap.exists()) {
      return showState({ text: "This profile isn't public or doesn't exist.", link: { label: "Back to the marketplace", href: "marketplace.html" } });
    }
    p = snap.data();
  } catch (error) {
    console.error("Could not load profile:", error);
    return showState({ text: "We could not load this profile right now. Please try again." });
  }

  const name = String(p.name || "REEVA Member").slice(0, 60);
  const isDesigner = p.role === "designer";
  document.title = name + " — REEVA";

  main.replaceChildren();
  const card = el("section", "card");

  const head = el("div", "head");
  const avatar = el("div", "avatar");
  const thumb = safeImage(p.thumb);
  if (thumb) {
    const img = document.createElement("img");
    img.src = thumb;
    img.alt = "";
    avatar.append(img);
  } else {
    avatar.textContent = (name[0] || "R").toUpperCase();
  }
  const titles = el("div");
  titles.append(el("h1", "", name));
  titles.append(el("span", "role", isDesigner ? "Designer" : "Member"));
  head.append(avatar, titles);
  card.append(head);

  const meta = el("ul", "meta");
  if (isDesigner && p.studio) meta.append(el("li", "", "🧵 " + String(p.studio).slice(0, 60)));
  if (p.location) meta.append(el("li", "", "📍 " + String(p.location).slice(0, 60)));
  const link = safeUrl(p.link || "");
  if (link) {
    const li = el("li");
    const a = el("a", "", "🔗 " + new URL(link).hostname.replace(/^www\./, ""));
    a.href = link;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    li.append(a);
    meta.append(li);
  }
  if (meta.children.length) card.append(meta);

  const tags = Array.isArray(p.interests) ? p.interests.slice(0, 5) : [];
  if (tags.length) {
    const chips = el("div", "chips");
    tags.forEach((t) => chips.append(el("span", "chip", String(t).slice(0, 40))));
    card.append(chips);
  }
  if (p.bio) card.append(el("p", "bio", String(p.bio).slice(0, 300)));
  main.append(card);

  if (!isDesigner) return;

  /* Designer's published pieces */
  main.append(el("h2", "", "Pieces by " + name));
  main.append(el("p", "sub", "Click a piece to see it in the marketplace."));
  const status = el("p", "state", "Loading pieces...");
  main.append(status);

  try {
    const snap = await getDocs(query(collection(db, "designs"), where("ownerUid", "==", uid), where("published", "==", true)));
    const pieces = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((d) => /^[A-Za-z0-9]{1,40}$/.test(d.id) && safeImage(d.image) && typeof d.name === "string")
      .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));

    if (!pieces.length) {
      status.className = "empty";
      status.textContent = "No published pieces yet.";
      return;
    }
    const grid = el("div", "grid");
    pieces.forEach((d) => {
      const a = el("a", "pubpiece");
      a.href = "marketplace.html?piece=" + encodeURIComponent("d-" + d.id);
      const img = document.createElement("img");
      img.src = safeImage(d.image);
      img.alt = d.name.slice(0, 100);
      img.loading = "lazy";
      a.append(img, el("b", "", d.name.slice(0, 100)), el("small", "", String(d.category || "")));
      a.append(el("span", "price", "$" + Number(d.price || 0).toFixed(2)));
      grid.append(a);
    });
    status.replaceWith(grid);
  } catch (error) {
    console.error("Could not load pieces:", error);
    status.textContent = "We could not load this designer's pieces right now.";
  }
}

init();
