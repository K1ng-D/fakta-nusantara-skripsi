"use client";

import Sidebar from "@/components/admin/Sidebar";
import { db } from "@/lib/firebase";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { motion } from "framer-motion";
import { Edit, Plus, Search, Tags, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";

export default function KategoriPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  };

  const getCategories = async () => {
    try {
      const q = query(
        collection(db, "categories"),
        orderBy("createdAt", "desc"),
      );
      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      setCategories(data);
    } catch (error) {
      console.log(error);
    }
  };

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name) return alert("Nama kategori wajib diisi");

    setLoading(true);

    try {
      if (editId) {
        await updateDoc(doc(db, "categories", editId), {
          name,
          slug: generateSlug(name),
          description,
          updatedAt: serverTimestamp(),
        });

        alert("Kategori berhasil diperbarui");
      } else {
        await addDoc(collection(db, "categories"), {
          name,
          slug: generateSlug(name),
          description,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        alert("Kategori berhasil ditambahkan");
      }

      resetForm();
      getCategories();
    } catch (error) {
      console.log(error);
      alert("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category: any) => {
    setEditId(category.id);
    setName(category.name);
    setDescription(category.description || "");
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("Yakin ingin menghapus kategori ini?");

    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "categories", id));
      alert("Kategori berhasil dihapus");
      getCategories();
    } catch (error) {
      console.log(error);
      alert("Gagal menghapus kategori");
    }
  };

  useEffect(() => {
    getCategories();
  }, []);

  const filteredCategories = categories.filter((category) =>
    category.name?.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <section className="ml-64 p-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
              <Tags size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">Data Kategori</h1>
              <p className="mt-1 text-slate-400">
                Kelola kategori berita yang akan digunakan saat membuat berita.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="grid gap-6 lg:grid-cols-3">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <h2 className="mb-5 text-xl font-semibold">
              {editId ? "Edit Kategori" : "Tambah Kategori"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Nama Kategori
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Politik"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Deskripsi
                </label>
                <textarea
                  placeholder="Deskripsi kategori"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                <Plus size={18} />
                {loading
                  ? "Menyimpan..."
                  : editId
                    ? "Update Kategori"
                    : "Tambah Kategori"}
              </button>

              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-700 py-3 font-medium text-slate-300 hover:bg-slate-800"
                >
                  <X size={18} />
                  Batal Edit
                </button>
              )}
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-6 lg:col-span-2"
          >
            <div className="mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="text-xl font-semibold">Daftar Kategori</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Total kategori: {categories.length}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4">
                <Search size={18} className="text-slate-500" />
                <input
                  type="text"
                  placeholder="Cari kategori..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent py-3 text-sm outline-none"
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-800">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-950 text-slate-400">
                  <tr>
                    <th className="px-4 py-3">No</th>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Slug</th>
                    <th className="px-4 py-3">Deskripsi</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCategories.length > 0 ? (
                    filteredCategories.map((category, index) => (
                      <tr
                        key={category.id}
                        className="border-t border-slate-800"
                      >
                        <td className="px-4 py-4 text-slate-400">
                          {index + 1}
                        </td>
                        <td className="px-4 py-4 font-medium">
                          {category.name}
                        </td>
                        <td className="px-4 py-4 text-slate-400">
                          {category.slug}
                        </td>
                        <td className="px-4 py-4 text-slate-400">
                          {category.description || "-"}
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(category)}
                              className="rounded-lg bg-yellow-500/10 p-2 text-yellow-400 hover:bg-yellow-500/20"
                            >
                              <Edit size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(category.id)}
                              className="rounded-lg bg-red-500/10 p-2 text-red-400 hover:bg-red-500/20"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        Belum ada kategori.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
