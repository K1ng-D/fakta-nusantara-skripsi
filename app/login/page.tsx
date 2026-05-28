"use client";

import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { ArrowLeft, Lock, Mail, Newspaper } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin/dashboard");
    } catch {
      setError("Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f5f5] text-neutral-900">
      <div className="border-b bg-[#111827] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3 text-sm">
          <div className="flex items-center gap-2">
            <Newspaper size={16} />
            <span>Fakta Nusantara</span>
          </div>

          <Link
            href="/"
            className="flex items-center gap-2 text-neutral-300 hover:text-white"
          >
            <ArrowLeft size={16} />
            Kembali ke Beranda
          </Link>
        </div>
      </div>

      <section className="mx-auto grid min-h-[calc(100vh-45px)] max-w-7xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid-cols-2">
        <div className="hidden lg:block">
          <p className="text-sm font-bold uppercase text-red-600">
            Admin Panel
          </p>

          <h1 className="mt-3 text-5xl font-bold leading-tight">
            Kelola Berita Fakta Nusantara dengan Mudah
          </h1>

          <p className="mt-5 max-w-xl text-lg leading-8 text-neutral-600">
            Masuk untuk mengelola data berita, kategori, gambar, dan sistem
            rekomendasi pada portal berita Fakta Nusantara.
          </p>

          <div className="mt-8 grid max-w-xl gap-4">
            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold">Manajemen Berita</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Tambah, ubah, dan hapus berita berdasarkan kategori yang telah
                dibuat.
              </p>
            </div>

            <div className="rounded-xl border border-neutral-200 bg-white p-5 shadow-sm">
              <h3 className="font-bold">Upload Gambar Cloudinary</h3>
              <p className="mt-2 text-sm leading-6 text-neutral-600">
                Gambar berita disimpan melalui Cloudinary agar tampilan portal
                lebih profesional.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="rounded-xl border border-neutral-200 bg-white p-8 shadow-sm">
            <div className="mb-8 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-red-600 text-white">
                <Newspaper size={26} />
              </div>

              <h2 className="mt-5 text-2xl font-bold">Login Admin</h2>
              <p className="mt-2 text-sm text-neutral-500">
                Masuk untuk mengelola portal berita.
              </p>
            </div>

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">
                  Email
                </label>

                <div className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4 focus-within:border-red-600">
                  <Mail size={18} className="text-neutral-400" />
                  <input
                    type="email"
                    className="w-full bg-transparent py-3 text-sm outline-none"
                    placeholder="admin@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-neutral-700">
                  Password
                </label>

                <div className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4 focus-within:border-red-600">
                  <Lock size={18} className="text-neutral-400" />
                  <input
                    type="password"
                    className="w-full bg-transparent py-3 text-sm outline-none"
                    placeholder="********"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-red-600 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {loading ? "Memproses..." : "Login"}
              </button>
            </form>
          </div>

          <p className="mt-5 text-center text-xs text-neutral-500">
            © 2026 Fakta Nusantara. Admin access only.
          </p>
        </div>
      </section>
    </main>
  );
}
