// REEVA | comments.js — comentarios del blog en tiempo real (publicar, editar y borrar los propios).
import { auth, db } from "./firebase.js";
import { collection, addDoc, query, where, onSnapshot, updateDoc, deleteDoc, doc, serverTimestamp }
  from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
const form = $("cForm"), input = $("cText"), list = $("cList"), note = $("cNote");
let stop = null, comments = [], post = null, editing = null, draft = "";

const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
};
const button = (text, onClick) => {
  const b = el("button", "comment__btn", text);
  b.type = "button";
  b.onclick = onClick;
  return b;
};

function renderNote() {
  const user = window.reevaUser;
  note.textContent = user ? "Posting as " + user.name : "Log in to post a comment.";
}

function render() {
  list.replaceChildren(...comments.map(c => {
    const item = el("article", "comment");
    item.append(el("b", "", String(c.name || "User")), el("small", "", String(c.date || "") + (c.edited ? " · Edited" : "")));
    const mine = auth.currentUser?.uid === c.uid;
    if (mine && editing === c.id) {
      const area = el("textarea");
      area.maxLength = 2000;
      area.value = draft;
      area.oninput = () => { draft = area.value; };
      item.append(area, button("Save changes", async () => {
        const text = draft.trim();
        if (!text) return toast("Your comment cannot be empty.");
        try {
          await updateDoc(doc(db, "comments", c.id), { text, edited: true, editedAt: serverTimestamp() });
          editing = null;
          render();
        } catch (error) { console.error(error); toast("Could not update comment."); }
      }), button("Cancel", () => { editing = null; render(); }));
    } else {
      item.append(el("p", "", String(c.text || "")));
      if (mine) item.append(
        button("Edit", () => { editing = c.id; draft = c.text; render(); }),
        button("Delete", async () => {
          if (!confirm("Delete your comment?")) return;
          try { await deleteDoc(doc(db, "comments", c.id)); }
          catch (error) { console.error(error); toast("Could not delete comment."); }
        }));
    }
    return item;
  }));
}

function subscribe() {
  if (stop) { stop(); stop = null; }
  post = window.reevaPost;
  comments = []; editing = null; input.value = "";
  render(); renderNote();
  if (!post) return;
  stop = onSnapshot(query(collection(db, "comments"), where("postKey", "==", post)), snap => {
    comments = snap.docs.map(d => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? Date.now()) - (a.createdAt?.toMillis?.() ?? Date.now()));
    render();
  }, error => { console.error("Could not load comments:", error); toast("Could not load comments."); });
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const user = window.reevaUser;
  if (!user) return window.reevaLogin?.();
  const text = input.value.trim();
  if (!text) return toast("Write a comment first.");
  $("cPost").disabled = true;
  try {
    await addDoc(collection(db, "comments"), {
      postKey: post,
      uid: user.uid,
      name: user.name.slice(0, 80),
      text,
      edited: false,
      date: new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
      createdAt: serverTimestamp()
    });
    input.value = "";
  } catch (error) {
    console.error("Could not post comment:", error);
    toast("Could not post comment. Please try again.");
  } finally { $("cPost").disabled = false; }
});

document.addEventListener("reeva:post", subscribe);
document.addEventListener("reeva:user", () => { renderNote(); render(); });
if (window.reevaPost) subscribe();
