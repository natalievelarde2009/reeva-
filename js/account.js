// REEVA | account.js — sesión, registro con rol (client / designer), Google y menú de usuario.
import { signInWithGoogle, registerWithEmail, loginWithEmail, logout } from "./auth.js";
import { auth, db } from "./firebase.js";
import { onAuthStateChanged, updateProfile } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
const overlay = $("loginOverlay"), form = $("modalAuthForm"), message = $("modalMessage");
const openBtn = $("loginOpen"), userIcon = openBtn.innerHTML;
let registering = false;
let busy = false;          // evita que onAuthStateChanged se adelante al registro
let choosingRole = false;  // modal en modo "elige tu tipo de cuenta"

const picked = () => form.querySelector('input[name="modalRole"]:checked')?.value || "";
const emailFields = [$("modalEmail"), $("modalPassword")];

function setMode(mode) {
  registering = mode === "signup";
  choosingRole = mode === "role";
  const extra = registering || choosingRole;
  $("modalNameWrap").hidden = !registering;
  $("modalRoleWrap").hidden = !extra;
  $("modalStudioWrap").hidden = !(extra && picked() === "designer");
  emailFields.forEach(i => { i.closest("label").hidden = choosingRole; i.disabled = choosingRole; });
  for (const sel of [".login-modal__tabs", ".login-modal__google", ".login-modal__divider"])
    overlay.querySelector(sel).hidden = choosingRole;
  $("modalLoginTab").classList.toggle("active", mode === "login");
  $("modalSignupTab").classList.toggle("active", registering);
  $("loginTitle").textContent = choosingRole ? "One last step" : registering ? "Create your account" : "Welcome back";
  $("loginSubtitle").textContent = choosingRole ? "Choose your account type. You can't change this later."
    : registering ? "Join the REEVA community" : "Log in to your REEVA account";
  $("modalSubmit").textContent = choosingRole ? "Continue" : registering ? "Create account" : "Log in";
  $("modalPassword").autocomplete = registering ? "new-password" : "current-password";
  message.textContent = "";
}

function showPassword(show) {
  $("modalPassword").type = show ? "text" : "password";
  $("modalEye").setAttribute("aria-label", show ? "Hide password" : "Show password");
  $("modalEye").setAttribute("aria-pressed", show);
}
$("modalEye").addEventListener("click", () => showPassword($("modalPassword").type === "password"));

function open(mode = "login") {
  form.reset();
  showPassword(false);
  setMode(mode);
  overlay.hidden = false;
  document.body.style.overflow = "hidden";
}
function close() { overlay.hidden = true; document.body.style.overflow = ""; }
window.reevaLogin = () => open("login");

$("modalLoginTab").addEventListener("click", () => setMode("login"));
$("modalSignupTab").addEventListener("click", () => setMode("signup"));
form.addEventListener("change", e => {
  if (e.target.name === "modalRole") $("modalStudioWrap").hidden = picked() !== "designer";
});

/* El rol solo se guarda si la cuenta todavía no tiene uno (las reglas de Firestore lo exigen). */
async function saveUserProfile(user, extra = {}) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  const old = snap.exists() ? snap.data() : {};
  const data = {
    uid: user.uid,
    name: String(old.name || extra.name || user.displayName || user.email || "User").slice(0, 60),
    email: user.email || "",
    picture: (user.photoURL || "").slice(0, 2000),
    provider: user.providerData[0]?.providerId || "password",
    updatedAt: serverTimestamp()
  };
  if (!snap.exists()) data.createdAt = serverTimestamp();
  const newRole = !old.role && ["client", "designer"].includes(extra.role) ? extra.role : "";
  if (newRole) {
    data.role = newRole;
    if (newRole === "designer") data.designerProfile = { studio: String(extra.studio || "").slice(0, 60) };
  }
  await setDoc(ref, data, { merge: true });

  if (newRole === "designer") {
    const nameLower = data.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().slice(0, 60);
    await setDoc(doc(db, "publicProfiles", user.uid), {
      uid: user.uid, name: data.name, nameLower, role: "designer",
      studio: data.designerProfile.studio,
      bio: "", location: "", link: "", interests: [], thumb: "", updatedAt: serverTimestamp()
    });
  }
}

/* ---------- Menú de usuario ---------- */
const menu = document.createElement("div");
menu.className = "user-menu";
menu.hidden = true;
menu.innerHTML = `
  <b class="user-menu__name"></b>
  <small class="user-menu__mail"></small>
  <span class="user-menu__role"></span>
  <a href="profile.html">My profile &rarr;</a>
  <button type="button" data-act="role">Choose account type</button>
  <button type="button" data-act="out">Log out</button>`;
document.querySelector(".nav").appendChild(menu);
menu.addEventListener("click", async e => {
  const act = e.target.dataset.act;
  if (!act) return;
  menu.hidden = true;
  if (act === "role") open("role");
  else {
    await logout();
    if (document.body.dataset.page === "profile") location.href = "index.html";
  }
});
document.addEventListener("click", e => {
  if (!menu.contains(e.target) && !openBtn.contains(e.target)) menu.hidden = true;
});
openBtn.addEventListener("click", () => {
  if (window.reevaUser) menu.hidden = !menu.hidden;
  else open("login");
});

function publish(user) {
  window.reevaUser = user;
  if (user) {
    const initial = document.createElement("span");
    initial.className = "nav-avatar";
    if (user.picture) {
      const img = document.createElement("img");
      img.src = user.picture; img.alt = ""; img.referrerPolicy = "no-referrer";
      initial.append(img);
    } else initial.textContent = (user.name[0] || "R").toUpperCase();
    openBtn.replaceChildren(initial);
    openBtn.setAttribute("aria-label", "Account");
    menu.querySelector(".user-menu__name").textContent = user.name;
    menu.querySelector(".user-menu__mail").textContent = user.email;
    menu.querySelector(".user-menu__role").textContent = { client: "Client", designer: "Designer" }[user.role] || "";
    menu.querySelector('[data-act="role"]').hidden = !!user.role;
  } else {
    openBtn.innerHTML = userIcon;
    openBtn.setAttribute("aria-label", "Log in");
    menu.hidden = true;
  }
  document.dispatchEvent(new CustomEvent("reeva:user"));
}

async function refresh(user) {
  if (!user) return publish(null);
  let data = {};
  try {
    const snap = await getDoc(doc(db, "users", user.uid));
    if (snap.exists()) data = snap.data();
  } catch (error) { console.error("Could not read account:", error); }
  publish({
    uid: user.uid,
    name: data.name || user.displayName || user.email || "User",
    email: user.email || "",
    picture: data.photo || user.photoURL || "",
    role: data.role || ""
  });
  return data;
}

onAuthStateChanged(auth, user => { if (!busy) refresh(user); });

const ERRORS = {
  "auth/email-already-in-use": "This email already has an account.",
  "auth/invalid-email": "Please enter a valid email.",
  "auth/invalid-credential": "Incorrect email or password.",
  "auth/weak-password": "Use at least 6 characters for your password.",
  "auth/popup-closed-by-user": "Google sign-in was cancelled.",
  "auth/popup-blocked": "Your browser blocked the sign-in popup.",
  "auth/unauthorized-domain": "This domain is not authorized in Firebase.",
  "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase.",
  "auth/too-many-requests": "Too many attempts. Please try again later."
};

async function run(button, action) {
  message.textContent = "";
  button.disabled = true;
  busy = true;
  try {
    const { user, extra } = await action();
    await saveUserProfile(user, extra);
    const data = await refresh(user);
    if (!data?.role) open("role");
    else {
      close();
      if (document.body.dataset.page === "profile") location.reload();
    }
  } catch (error) {
    console.error("Account error:", error);
    message.textContent = ERRORS[error.code] || `Something went wrong (${error.code || "error"}).`;
    if (auth.currentUser) refresh(auth.currentUser);
  } finally {
    button.disabled = false;
    busy = false;
  }
}

$("modalGoogle").addEventListener("click", () =>
  run($("modalGoogle"), async () => ({ user: await signInWithGoogle(), extra: {} })));

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = $("modalName").value.trim();
  const extra = { name, role: picked(), studio: $("modalStudio").value.trim() };
  if (registering && name.length < 2) return void (message.textContent = "Please enter your name.");
  if ((registering || choosingRole) && !extra.role) return void (message.textContent = "Please choose Client or Designer.");
  run($("modalSubmit"), async () => {
    if (choosingRole) return { user: auth.currentUser, extra };
    const email = $("modalEmail").value.trim(), pass = $("modalPassword").value;
    if (!registering) return { user: await loginWithEmail(email, pass), extra: {} };
    const user = await registerWithEmail(email, pass);
    await updateProfile(user, { displayName: name });
    return { user, extra };
  });
});

if (location.hash === "#login") open("login");
