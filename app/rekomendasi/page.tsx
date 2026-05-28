"use client";

import Sidebar from "@/components/admin/Sidebar";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { motion } from "framer-motion";
import { Search, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";

export default function RekomendasiPage() {
  const [news, setNews] = useState<any[]>([]);
  const [selectedNewsId, setSelectedNewsId] = useState("");
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const getNews = async () => {
    const q = query(collection(db, "news"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setNews(data);
  };

  const preprocessText = (text: string) => {
    const stopwords = [
      "yang",
      "dan",
      "di",
      "ke",
      "dari",
      "untuk",
      "dengan",
      "pada",
      "adalah",
      "ini",
      "itu",
      "dalam",
      "sebagai",
      "atau",
      "oleh",
      "akan",
    ];

    return text
      .toLowerCase()
      .replace(/[^\w\s]/g, "")
      .split(/\s+/)
      .filter((word) => word && !stopwords.includes(word));
  };

  const calculateSimilarity = (textA: string, textB: string) => {
    const wordsA = preprocessText(textA);
    const wordsB = preprocessText(textB);

    const allWords = Array.from(new Set([...wordsA, ...wordsB]));

    const vectorA = allWords.map(
      (word) => wordsA.filter((item) => item === word).length,
    );

    const vectorB = allWords.map(
      (word) => wordsB.filter((item) => item === word).length,
    );

    const dotProduct = vectorA.reduce(
      (sum, value, index) => sum + value * vectorB[index],
      0,
    );

    const magnitudeA = Math.sqrt(
      vectorA.reduce((sum, value) => sum + value * value, 0),
    );

    const magnitudeB = Math.sqrt(
      vectorB.reduce((sum, value) => sum + value * value, 0),
    );

    if (magnitudeA === 0 || magnitudeB === 0) return 0;

    return dotProduct / (magnitudeA * magnitudeB);
  };

  const handleRecommendation = () => {
    if (!selectedNewsId) {
      alert("Pilih berita terlebih dahulu");
      return;
    }

    const selectedNews = news.find((item) => item.id === selectedNewsId);

    if (!selectedNews) return;

    const selectedText = `
      ${selectedNews.title}
      ${selectedNews.categoryName}
      ${selectedNews.description}
      ${selectedNews.content}
    `;

    const result = news
      .filter((item) => item.id !== selectedNewsId)
      .map((item) => {
        const comparedText = `
          ${item.title}
          ${item.categoryName}
          ${item.description}
          ${item.content}
        `;

        const similarity = calculateSimilarity(selectedText, comparedText);

        return {
          ...item,
          similarity,
        };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    setRecommendations(result);
  };

  useEffect(() => {
    getNews();
  }, []);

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
              <Sparkles size={24} />
            </div>

            <div>
              <h1 className="text-3xl font-bold">Rekomendasi Berita</h1>
              <p className="mt-1 text-slate-400">
                Simulasi rekomendasi berdasarkan kemiripan judul, kategori,
                deskripsi, dan isi berita.
              </p>
            </div>
          </div>
        </motion.div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <label className="mb-2 block text-sm text-slate-300">
            Pilih Berita Acuan
          </label>

          <div className="flex flex-col gap-4 md:flex-row">
            <select
              value={selectedNewsId}
              onChange={(e) => setSelectedNewsId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Pilih berita</option>
              {news.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>

            <button
              onClick={handleRecommendation}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-medium hover:bg-blue-700"
            >
              <Search size={18} />
              Proses
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Hasil Rekomendasi</h2>

          <div className="mt-5 overflow-hidden rounded-xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950 text-slate-400">
                <tr>
                  <th className="px-4 py-3">No</th>
                  <th className="px-4 py-3">Judul</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Similarity</th>
                </tr>
              </thead>

              <tbody>
                {recommendations.length > 0 ? (
                  recommendations.map((item, index) => (
                    <tr key={item.id} className="border-t border-slate-800">
                      <td className="px-4 py-4 text-slate-400">{index + 1}</td>
                      <td className="px-4 py-4 font-medium">{item.title}</td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-blue-500/10 px-3 py-1 text-xs text-blue-400">
                          {item.categoryName}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-green-400">
                        {item.similarity.toFixed(2)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-slate-400"
                    >
                      Belum ada hasil rekomendasi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
