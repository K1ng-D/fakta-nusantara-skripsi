"use client";

import Sidebar from "@/components/admin/Sidebar";
import { motion } from "framer-motion";
import { Newspaper, Tags, Sparkles, Users } from "lucide-react";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <Sidebar />

      <section className="ml-64 p-8">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">Dashboard Admin</h1>
          <p className="mt-2 text-slate-400">
            Kelola berita, kategori, dan riwayat rekomendasi Fakta Nusantara.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-6 md:grid-cols-4">
          <StatCard title="Total Berita" value="0" icon={<Newspaper />} />
          <StatCard title="Total Kategori" value="0" icon={<Tags />} />
          <StatCard title="Rekomendasi" value="0" icon={<Sparkles />} />
          <StatCard title="Pengunjung" value="0" icon={<Users />} />
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Ringkasan Sistem</h2>
          <p className="mt-3 text-sm leading-7 text-slate-400">
            Sistem ini digunakan untuk mengelola berita pada platform Fakta
            Nusantara. Fitur rekomendasi akan memproses data berita berdasarkan
            judul, kategori, dan isi berita menggunakan metode Content-Based
            Filtering, TF-IDF, dan Cosine Similarity.
          </p>
        </div>
      </section>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="rounded-2xl border border-slate-800 bg-slate-900 p-5"
    >
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400">
        {icon}
      </div>
      <p className="text-sm text-slate-400">{title}</p>
      <h3 className="mt-2 text-3xl font-bold">{value}</h3>
    </motion.div>
  );
}
