"use client";

import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  Newspaper,
  Phone,
  Share2,
  Sparkles,
  Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";

export default function DetailBeritaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  const [news, setNews] = useState<any[]>([]);
  const [detail, setDetail] = useState<any>(null);
  const [recommendations, setRecommendations] = useState<any[]>([]);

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

  const getDetail = async () => {
    if (!slug) return;

    const q = query(collection(db, "news"), where("slug", "==", slug));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const docData = snapshot.docs[0];

      setDetail({
        id: docData.id,
        ...docData.data(),
      });
    }
  };

  const getAllNews = async () => {
    const snapshot = await getDocs(collection(db, "news"));

    const data = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    setNews(data);
  };

  useEffect(() => {
    getDetail();
    getAllNews();
  }, [slug]);

  useEffect(() => {
    if (!detail || news.length === 0) return;

    const selectedText = `
      ${detail.title}
      ${detail.categoryName}
      ${detail.description}
      ${detail.content}
    `;

    const result = news
      .filter((item) => item.id !== detail.id)
      .map((item) => {
        const comparedText = `
          ${item.title}
          ${item.categoryName}
          ${item.description}
          ${item.content}
        `;

        return {
          ...item,
          similarity: calculateSimilarity(selectedText, comparedText),
        };
      })
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 5);

    setRecommendations(result);
  }, [detail, news]);

  const popularNews = news.filter((item) => item.id !== detail?.id).slice(0, 5);

  const categories = Array.from(
    new Set(news.map((item) => item.categoryName).filter(Boolean)),
  );

  if (!detail) {
    return (
      <main className="min-h-screen bg-[#f5f5f5]">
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
        <div className="mx-auto max-w-7xl px-6 py-20 text-center text-neutral-500">
          Memuat berita...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f5f5f5] text-neutral-900">
      <Navbar />

      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-red-600"
          >
            <ArrowLeft size={16} />
            Kembali ke Berita
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <article className="lg:col-span-2">
            <div className="overflow-hidden rounded-xl bg-white shadow-sm">
              <div className="p-6 md:p-8">
                <span className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1 text-xs font-bold uppercase text-white">
                  <Tag size={13} />
                  {detail.categoryName}
                </span>

                <h1 className="mt-5 text-3xl font-bold leading-tight text-neutral-900 md:text-5xl">
                  {detail.title}
                </h1>

                <p className="mt-4 text-lg leading-8 text-neutral-600">
                  {detail.description}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-4 border-b pb-6 text-sm text-neutral-500">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={16} />
                    Fakta Nusantara
                  </span>

                  <span className="flex items-center gap-2">
                    <Clock size={16} />
                    Berita Terbaru
                  </span>

                  <button className="flex items-center gap-2 font-semibold text-red-600 hover:text-red-700">
                    <Share2 size={16} />
                    Bagikan
                  </button>
                </div>
              </div>

              <div className="relative h-[420px]">
                {detail.imageUrl ? (
                  <Image
                    src={detail.imageUrl}
                    alt={detail.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="h-full bg-neutral-300" />
                )}
              </div>

              <div className="p-6 md:p-8">
                <div className="prose prose-neutral max-w-none">
                  <p className="whitespace-pre-line text-[17px] leading-9 text-neutral-800">
                    {detail.content}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <aside className="space-y-6">
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between border-b pb-3">
                <h2 className="text-lg font-bold">Rekomendasi Berita</h2>
                <Sparkles size={18} className="text-red-600" />
              </div>

              <div className="space-y-4">
                {recommendations.length > 0 ? (
                  recommendations.map((item) => (
                    <Link
                      key={item.id}
                      href={`/berita/${item.slug}`}
                      className="group flex gap-4 border-b pb-4 last:border-0"
                    >
                      <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-md bg-neutral-200">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-cover"
                            unoptimized
                          />
                        ) : null}
                      </div>

                      <div>
                        <span className="text-xs font-bold uppercase text-red-600">
                          {item.categoryName}
                        </span>

                        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-6 group-hover:text-red-600">
                          {item.title}
                        </h3>

                        <p className="mt-1 text-xs font-semibold text-green-600">
                          Similarity {(item.similarity * 100).toFixed(0)}%
                        </p>
                      </div>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-neutral-500">
                    Belum ada rekomendasi berita.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mb-5 flex items-center justify-between border-b pb-3">
                <h2 className="text-lg font-bold">Berita Lainnya</h2>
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
            </div>
          </aside>
        </div>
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
