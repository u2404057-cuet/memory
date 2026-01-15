import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { signOut } from "firebase/auth";
import {
    collection,
    addDoc,
    deleteDoc,
    doc,
    onSnapshot,
    orderBy,
    query,
    serverTimestamp,
    updateDoc,
  } from "firebase/firestore";
  
  
import { auth, db } from "../firebase";

function Modal({ open, onClose, children }) {
    return (
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-black/70" onClick={onClose} />
  
            <div className="absolute inset-0 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: 10 }}
                transition={{ duration: 0.18 }}
                className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900/80 backdrop-blur p-5 shadow-2xl"
              >
                {children}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    );
  }
  

export default function Home() {
  const user = auth.currentUser;

  const [memories, setMemories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);


  const initials = useMemo(() => {
    const name = user?.displayName || user?.email || "U";
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  }, [user]);

  // realtime listener for this user's memories
  useEffect(() => {
    if (!user?.uid) return;

    const colRef = collection(db, "users", user.uid, "memories");
    const q = query(colRef, orderBy("createdAt", "desc"));

    const unsub = onSnapshot(
      q,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));
        setMemories(items);
        setLoading(false);
      },
      (err) => {
        console.error(err);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [user?.uid]);

  function resetForm() {
    setTitle("");
    setDesc("");
    setEditingId(null);
  }  


  function handleOpen() {
    resetForm();
    setOpen(true);
  }
  function handleEditOpen(memory) {
    setTitle(memory.title || "");
    setDesc(memory.desc || "");
    setEditingId(memory.id);
    setOpen(true);
  }
  


  async function handleSave() {
    if (!title.trim() || !desc.trim() || !user?.uid) return;
  
    // EDIT mode -> update doc
    if (editingId) {
      await updateDoc(doc(db, "users", user.uid, "memories", editingId), {
        title: title.trim(),
        desc: desc.trim(),
      });
      setOpen(false);
      resetForm();
      return;
    }
  
    // CREATE mode -> add new doc
    const colRef = collection(db, "users", user.uid, "memories");
    await addDoc(colRef, {
      title: title.trim(),
      desc: desc.trim(),
      createdAt: serverTimestamp(),
    });
  
    setOpen(false);
    resetForm();
  }
  


  async function handleDelete(id) {
    if (!user?.uid) return;
    await deleteDoc(doc(db, "users", user.uid, "memories", id));
  }

  async function handleLogout() {
    await signOut(auth);
  }
  const filteredMemories = memories.filter((m) => {
    const t = (m.title || "").toLowerCase();
    const d = (m.desc || "").toLowerCase();
    const s = search.toLowerCase();
    return t.includes(s) || d.includes(s);
  });


  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* top bar */}
      <div className="sticky top-0 z-40 border-b border-zinc-900 bg-zinc-950/70 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Memories</h1>
            <p className="text-sm text-zinc-400">
              Save little moments. Keep them forever.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpen}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-2 text-sm font-semibold"
            >
              + Create Memory
            </button>

            <div className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-2">
              <div className="h-8 w-8 rounded-lg bg-zinc-800/70 border border-zinc-700/60 flex items-center justify-center text-xs font-semibold">
                {initials}
              </div>
              <div className="hidden sm:block">
                <div className="text-xs text-zinc-300 leading-4">
                  {user?.displayName || "User"}
                </div>
                <div className="text-[11px] text-zinc-500 leading-4">
                  {user?.email}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="ml-2 text-xs text-zinc-300 hover:text-white"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* content */}
      <div className="mx-auto max-w-6xl px-4 py-6">
  {/* search */}
  <div className="mb-5">
    <input
      value={search}
      onChange={(e) => setSearch(e.target.value)}
      placeholder="Search memories..."
      className="w-full rounded-2xl bg-zinc-900/40 border border-zinc-800 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40"
    />
  </div>

        {loading ? (
          <div className="mt-10 text-center text-sm text-zinc-400">
            Loading memories…
          </div>
        ) : memories.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-zinc-900 bg-zinc-900/30 p-8 text-center">
            <div className="text-lg font-semibold">No memories yet</div>
            <div className="mt-2 text-sm text-zinc-400">
              Click <span className="text-zinc-200 font-medium">Create Memory</span>{" "}
              to add your first one.
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-4">
            {filteredMemories.map((m) => (
              <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              whileHover={{ y: -3 }}
              className="w-full sm:w-[calc(50%-8px)] lg:w-[calc(33.333%-10.7px)] rounded-2xl border border-zinc-800 bg-zinc-900/40 backdrop-blur p-4 shadow-lg hover:border-indigo-500/30 hover:shadow-indigo-500/10"
            >
            
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-lg font-semibold">{m.title}</div>
                    <div className="mt-2 text-sm text-zinc-300 whitespace-pre-wrap">
                      {m.desc}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-2">
  <button
    onClick={() => handleEditOpen(m)}
    className="rounded-xl border border-zinc-800 bg-zinc-950/30 hover:bg-zinc-950/60 transition px-3 py-2 text-xs text-zinc-200"
    title="Edit"
  >
    Edit
  </button>

  <button
    onClick={() => handleDelete(m.id)}
    className="rounded-xl border border-zinc-800 bg-zinc-950/30 hover:bg-zinc-950/60 transition px-3 py-2 text-xs text-zinc-200"
    title="Delete"
  >
    Delete
  </button>
</div>

                </div>

                <div className="mt-4 text-[11px] text-zinc-500">
                  {m.createdAt?.toDate
                    ? m.createdAt.toDate().toLocaleString()
                    : "Just now"}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* modal */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
  {editingId ? "Edit memory" : "Create a memory"}
</h2>

          <button
            onClick={() => setOpen(false)}
            className="rounded-lg border border-zinc-800 bg-zinc-950/30 hover:bg-zinc-950/60 transition px-3 py-1.5 text-xs"
          >
            Close
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., First day at university"
              className="w-full rounded-xl bg-zinc-950/40 border border-zinc-800 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40"
            />
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">
              Description
            </label>
            <textarea
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder="Write what happened…"
              rows={5}
              className="w-full rounded-xl bg-zinc-950/40 border border-zinc-800 px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setOpen(false)}
              className="rounded-xl border border-zinc-800 bg-zinc-950/30 hover:bg-zinc-950/60 transition px-4 py-2 text-sm"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={!title.trim() || !desc.trim()}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-500 transition px-4 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {editingId ? "Save changes" : "Save"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
