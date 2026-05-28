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
import {
  Edit,
  ImagePlus,
  Newspaper,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function BeritaPage() {
  const [news, setNews] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [content, setContent] = useState("");

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");

  const [editId, setEditId] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const generateSlug = (text: string) => {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/\s+/g, "-");
  };

  const getCategories = async () => {
    const q = query(collection(db, "categories"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setCategories(data);
  };

  const getNews = async () => {
    const q = query(collection(db, "news"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setNews(data);
  };

  const uploadToCloudinary = async () => {
    if (!imageFile) return imageUrl;

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", imageFile);
      formData.append(
        "upload_preset",
        process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET as string,
      );

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Upload gagal");
      }

      return data.secure_url;
    } catch (error) {
      console.log(error);
      alert("Upload gambar gagal");
      return "";
    } finally {
      setUploading(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setCategoryId("");
    setDescription("");
    setContent("");
    setImageFile(null);
    setImageUrl("");
    setEditId("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title || !categoryId || !description || !content) {
      alert("Semua field wajib diisi");
      return;
    }

    if (!editId && !imageFile) {
      alert("Gambar berita wajib diupload");
      return;
    }

    setLoading(true);

    try {
      const uploadedImageUrl = await uploadToCloudinary();

      if (!uploadedImageUrl) {
        setLoading(false);
        return;
      }

      const selectedCategory = categories.find(
        (category) => category.id === categoryId,
      );

      if (editId) {
        await updateDoc(doc(db, "news", editId), {
          title,
          slug: generateSlug(title),
          categoryId,
          categoryName: selectedCategory?.name || "",
          description,
          content,
          imageUrl: uploadedImageUrl,
          updatedAt: serverTimestamp(),
        });

        alert("Berita berhasil diperbarui");
      } else {
        await addDoc(collection(db, "news"), {
          title,
          slug: generateSlug(title),
          categoryId,
          categoryName: selectedCategory?.name || "",
          description,
          content,
          imageUrl: uploadedImageUrl,
          status: "published",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        alert("Berita berhasil ditambahkan");
      }

      resetForm();
      getNews();
    } catch (error) {
      console.log(error);
      alert("Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (item: any) => {
    setEditId(item.id);
    setTitle(item.title);
    setCategoryId(item.categoryId);
    setDescription(item.description);
    setContent(item.content);
    setImageUrl(item.imageUrl || "");
    setImageFile(null);
  };

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm("Yakin ingin menghapus berita ini?");
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "news", id));
      alert("Berita berhasil dihapus");
      getNews();
    } catch (error) {
      console.log(error);
      alert("Gagal menghapus berita");
    }
  };

  useEffect(() => {
    getCategories();
    getNews();
  }, []);

  const filteredNews = news.filter((item) =>
    item.title?.toLowerCase().includes(search.toLowerCase()),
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
              <Newspaper size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">Data Berita</h1>
              <p className="mt-1 text-slate-400">
                Kelola berita Fakta Nusantara berdasarkan kategori yang telah
                dibuat.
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
              {editId ? "Edit Berita" : "Tambah Berita"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Judul Berita
                </label>
                <input
                  type="text"
                  placeholder="Masukkan judul berita"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Kategori
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Pilih kategori</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Gambar Berita
                </label>

                <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950 px-4 py-6 text-center hover:border-blue-500">
                  <ImagePlus className="mb-2 text-blue-400" size={28} />
                  <span className="text-sm text-slate-300">
                    Klik untuk upload gambar
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    JPG, PNG, WEBP
                  </span>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0] || null;
                      setImageFile(file);

                      if (file) {
                        const previewUrl = URL.createObjectURL(file);
                        setImageUrl(previewUrl);
                      }
                    }}
                    className="hidden"
                  />
                </label>

                {imageUrl && (
                  <div className="relative mt-4 h-40 w-full overflow-hidden rounded-xl border border-slate-800">
                    <Image
                      src={imageUrl}
                      alt="Preview gambar"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Deskripsi Singkat
                </label>
                <textarea
                  placeholder="Deskripsi singkat berita"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Isi Berita
                </label>
                <textarea
                  placeholder="Isi lengkap berita"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  rows={7}
                  className="w-full resize-none rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading || uploading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-medium hover:bg-blue-700 disabled:opacity-60"
              >
                <Plus size={18} />
                {loading || uploading
                  ? "Menyimpan..."
                  : editId
                    ? "Update Berita"
                    : "Tambah Berita"}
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
                <h2 className="text-xl font-semibold">Daftar Berita</h2>
                <p className="mt-1 text-sm text-slate-400">
                  Total berita: {news.length}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950 px-4">
                <Search size={18} className="text-slate-500" />
                <input
                  type="text"
                  placeholder="Cari berita..."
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
                    <th className="px-4 py-3">Gambar</th>
                    <th className="px-4 py-3">Judul</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Deskripsi</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredNews.length > 0 ? (
                    filteredNews.map((item, index) => (
                      <tr key={item.id} className="border-t border-slate-800">
                        <td className="px-4 py-4 text-slate-400">
                          {index + 1}
                        </td>

                        <td className="px-4 py-4">
                          {item.imageUrl ? (
                            <div className="relative h-14 w-20 overflow-hidden rounded-lg">
                              <Image
                                src={item.imageUrl}
                                alt={item.title}
                                fill
                                className="object-cover"
                                unoptimized
                              />
                            </div>
                          ) : (
                            <div className="h-14 w-20 rounded-lg bg-slate-800" />
                          )}
                        </td>

                        <td className="px-4 py-4 font-medium">{item.title}</td>

                        <td className="px-4 py-4">
                          <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                            {item.categoryName}
                          </span>
                        </td>

                        <td className="px-4 py-4 text-slate-400">
                          <p className="line-clamp-2">{item.description}</p>
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className="rounded-lg bg-yellow-500/10 p-2 text-yellow-400 hover:bg-yellow-500/20"
                            >
                              <Edit size={16} />
                            </button>

                            <button
                              onClick={() => handleDelete(item.id)}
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
                        colSpan={6}
                        className="px-4 py-8 text-center text-slate-400"
                      >
                        Belum ada berita.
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
