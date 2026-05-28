"use client";

import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import {
  Filter,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
  Clock,
  Tag,
  Newspaper,
  Mail,
  Phone,
  CalendarDays,
  MapPin,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function BeritaPage() {
  const [news, setNews] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  const [queryText, setQueryText] = useState("");
  const [recommendationCategory, setRecommendationCategory] = useState("Semua");
  const [recommendationLimit, setRecommendationLimit] = useState(6);
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [hasRecommended, setHasRecommended] = useState(false);

  const getNews = async () => {
    const q = query(collection(db, "news"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setNews(data);
  };

  useEffect(() => {
    getNews();
  }, []);

  const categories = [
    "Semua",
    ...Array.from(
      new Set(news.map((item) => item.categoryName).filter(Boolean)),
    ),
  ];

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
    "berita",
    "kegiatan",
  ];

  const preprocessText = (text: string) => {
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
    if (!queryText.trim()) {
      alert("Masukkan query atau topik rekomendasi terlebih dahulu");
      return;
    }

    const filteredByCategory = news.filter((item) => {
      if (recommendationCategory === "Semua") return true;
      return item.categoryName === recommendationCategory;
    });

    const result = filteredByCategory
      .map((item) => {
        const newsText = `
          ${item.title}
          ${item.categoryName}
          ${item.description}
          ${item.content}
        `;

        return {
          ...item,
          similarity: calculateSimilarity(queryText, newsText),
        };
      })
      .filter((item) => item.similarity > 0)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, recommendationLimit);

    setRecommendations(result);
    setHasRecommended(true);
  };

  const resetRecommendation = () => {
    setQueryText("");
    setRecommendationCategory("Semua");
    setRecommendationLimit(6);
    setRecommendations([]);
    setHasRecommended(false);
  };

  const filteredNews = news.filter((item) => {
    const matchSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.content?.toLowerCase().includes(search.toLowerCase());

    const matchCategory =
      selectedCategory === "Semua" || item.categoryName === selectedCategory;

    return matchSearch && matchCategory;
  });

  const headline = filteredNews[0];
  const otherNews = filteredNews.slice(1);
  const popularNews = news.slice(0, 5);

  return (
    <main className="min-h-screen bg-[#f5f5f5] text-neutral-900">
      <div className="border-b bg-[#111827] text-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-3 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <CalendarDays size={16} />
            <span>Portal Berita Fakta Nusantara</span>
          </div>

          <div className="flex items-center gap-3 text-neutral-300">
            <MapPin size={16} />
            <span>Surakarta, Jawa Tengah</span>
          </div>
        </div>
      </div>
      <Navbar />

      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase text-red-600">
            <Newspaper size={16} />
            Portal Berita
          </div>

          <h1 className="mt-3 text-4xl font-bold text-neutral-900">
            Berita Fakta Nusantara
          </h1>

          <p className="mt-3 max-w-2xl text-neutral-600">
            Temukan berita terbaru, pilih berdasarkan kategori, atau gunakan
            sistem rekomendasi untuk mencari berita yang paling relevan.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4 md:col-span-2">
              <Search size={20} className="text-neutral-400" />
              <input
                type="text"
                placeholder="Cari berita..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent py-4 text-sm outline-none"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-lg border border-neutral-300 bg-white px-4 py-4 text-sm outline-none"
            >
              {categories.map((category, index) => (
                <option key={index} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {headline ? (
              <Link
                href={`/berita/${headline.slug}`}
                className="group block overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="relative h-[430px]">
                  {headline.imageUrl ? (
                    <Image
                      src={headline.imageUrl}
                      alt={headline.title}
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="h-full bg-neutral-300" />
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  <div className="absolute bottom-0 p-6 text-white">
                    <span className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1 text-xs font-bold uppercase">
                      <Tag size={13} />
                      {headline.categoryName}
                    </span>

                    <h2 className="mt-4 text-3xl font-bold leading-tight md:text-4xl">
                      {headline.title}
                    </h2>

                    <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-6 text-neutral-200">
                      {headline.description}
                    </p>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="flex h-[430px] items-center justify-center rounded-xl bg-white text-neutral-500 shadow-sm">
                Belum ada berita.
              </div>
            )}
          </div>

          <aside className="rounded-xl bg-white p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-bold">Berita Populer</h2>
              <Newspaper size={18} className="text-red-600" />
            </div>

            <div className="space-y-4">
              {popularNews.map((item, index) => (
                <Link
                  key={item.id}
                  href={`/berita/${item.slug}`}
                  className="flex gap-4 border-b pb-4 last:border-0"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-red-600 text-sm font-bold text-white">
                    {index + 1}
                  </div>

                  <div>
                    <h3 className="line-clamp-2 text-sm font-semibold leading-6 hover:text-red-600">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500">
                      {item.categoryName}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-10">
        <div className="rounded-xl border border-neutral-200 bg-white shadow-sm">
          <div className="border-b p-6">
            <div className="flex items-center gap-2 text-red-600">
              <Sparkles size={20} />
              <h2 className="text-xl font-bold text-neutral-900">
                Sistem Rekomendasi Berita
              </h2>
            </div>
            <p className="mt-2 text-sm text-neutral-600">
              Masukkan query, pilih kategori, dan tentukan jumlah rekomendasi
              untuk menemukan berita paling relevan.
            </p>
          </div>

          <div className="grid gap-5 p-6 lg:grid-cols-4">
            <div className="lg:col-span-2">
              <label className="mb-2 block text-sm font-semibold text-neutral-700">
                Query / Topik
              </label>
              <textarea
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Contoh: pembinaan anak, hukum pidana, kesehatan klien..."
                rows={5}
                className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-neutral-700">
                Kategori
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4">
                <Filter size={18} className="text-neutral-400" />
                <select
                  value={recommendationCategory}
                  onChange={(e) => setRecommendationCategory(e.target.value)}
                  className="w-full bg-transparent py-3 text-sm outline-none"
                >
                  {categories.map((category, index) => (
                    <option key={index} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <label className="mb-2 mt-5 block text-sm font-semibold text-neutral-700">
                Jumlah
              </label>
              <div className="flex items-center gap-3 rounded-lg border border-neutral-300 bg-white px-4">
                <SlidersHorizontal size={18} className="text-neutral-400" />
                <select
                  value={recommendationLimit}
                  onChange={(e) =>
                    setRecommendationLimit(Number(e.target.value))
                  }
                  className="w-full bg-transparent py-3 text-sm outline-none"
                >
                  <option value={3}>3 Berita</option>
                  <option value={5}>5 Berita</option>
                  <option value={6}>6 Berita</option>
                  <option value={9}>9 Berita</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col justify-end gap-3">
              <button
                onClick={handleRecommendation}
                className="rounded-lg bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
              >
                Proses Rekomendasi
              </button>

              <button
                onClick={resetRecommendation}
                className="flex items-center justify-center gap-2 rounded-lg border border-neutral-300 px-6 py-3 text-sm font-semibold text-neutral-700 hover:bg-neutral-100"
              >
                <X size={17} />
                Reset
              </button>
            </div>
          </div>

          {hasRecommended && (
            <div className="border-t p-6">
              <h3 className="text-lg font-bold">Hasil Rekomendasi</h3>
              <p className="mt-1 text-sm text-neutral-500">
                Berdasarkan query:{" "}
                <span className="font-semibold text-red-600">
                  "{queryText}"
                </span>
              </p>

              {recommendations.length > 0 ? (
                <div className="mt-6 grid gap-6 md:grid-cols-3">
                  {recommendations.map((item) => (
                    <Link
                      key={item.id}
                      href={`/berita/${item.slug}`}
                      className="group overflow-hidden rounded-xl border border-neutral-200 bg-white transition hover:shadow-md"
                    >
                      <div className="relative h-44">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="h-full bg-neutral-300" />
                        )}
                      </div>

                      <div className="p-4">
                        <span className="text-xs font-bold uppercase text-red-600">
                          {item.categoryName}
                        </span>

                        <h3 className="mt-2 line-clamp-2 font-bold leading-6 group-hover:text-red-600">
                          {item.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-600">
                          {item.description}
                        </p>

                        <p className="mt-3 text-xs font-semibold text-green-600">
                          Similarity {(item.similarity * 100).toFixed(0)}%
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-6 rounded-lg border bg-neutral-50 p-6 text-center text-sm text-neutral-500">
                  Tidak ada berita yang relevan dengan query dan kategori yang
                  dipilih.
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-12">
        <div className="mb-6 flex items-center justify-between border-b border-neutral-300 pb-3">
          <div>
            <h2 className="text-2xl font-bold">Daftar Berita</h2>
            <p className="mt-1 text-sm text-neutral-500">
              Total berita ditampilkan: {filteredNews.length}
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {otherNews.map((item) => (
            <Link
              key={item.id}
              href={`/berita/${item.slug}`}
              className="group overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative h-52">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="h-full bg-neutral-300" />
                )}
              </div>

              <div className="p-5">
                <span className="text-xs font-bold uppercase text-red-600">
                  {item.categoryName}
                </span>

                <h3 className="mt-2 line-clamp-2 text-lg font-bold leading-7 group-hover:text-red-600">
                  {item.title}
                </h3>

                <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-600">
                  {item.description}
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
                  <Clock size={14} />
                  <span>Fakta Nusantara</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredNews.length === 0 && (
          <div className="rounded-xl bg-white p-10 text-center text-neutral-500 shadow-sm">
            Berita tidak ditemukan.
          </div>
        )}
      </section>
      <footer className="bg-[#111827] text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-3">
          <div>
            <h2 className="text-2xl font-bold">Fakta Nusantara</h2>
            <p className="mt-3 text-sm leading-7 text-neutral-300">
              Portal berita terpercaya yang menyajikan informasi terkini, cepat,
              dan relevan untuk masyarakat.
            </p>
          </div>

          <div>
            <h3 className="font-bold">Kategori</h3>
            <div className="mt-4 space-y-2 text-sm text-neutral-300">
              {categories.slice(0, 6).map((category) => (
                <p key={category}>{category}</p>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold">Kontak</h3>
            <div className="mt-4 space-y-3 text-sm text-neutral-300">
              <p className="flex items-center gap-2">
                <Mail size={16} />
                bapassolo@gmail.com
              </p>
              <p className="flex items-center gap-2">
                <Phone size={16} />
                0858-6799-8553
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 py-4 text-center text-sm text-neutral-400">
          © 2026 Fakta Nusantara. All Rights Reserved.
        </div>
      </footer>
    </main>
  );
}
