"use client";

import Navbar from "@/components/Navbar";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Mail,
  MapPin,
  Newspaper,
  Phone,
  Tag,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [news, setNews] = useState<any[]>([]);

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

  const headline = news[0];
  const latestNews = news.slice(1, 7);
  const popularNews = news.slice(0, 5);

  const categories = Array.from(
    new Set(news.map((item) => item.categoryName).filter(Boolean)),
  );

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

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              {headline ? (
                <Link
                  href={`/berita/${headline.slug}`}
                  className="group block overflow-hidden rounded-xl bg-white shadow-sm"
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

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    <div className="absolute bottom-0 p-6 text-white">
                      <span className="inline-flex items-center gap-1 rounded bg-red-600 px-3 py-1 text-xs font-semibold uppercase">
                        <Tag size={13} />
                        {headline.categoryName}
                      </span>

                      <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight md:text-4xl">
                        {headline.title}
                      </h1>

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
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-6 flex items-center justify-between border-b border-neutral-300 pb-3">
          <h2 className="text-2xl font-bold">Berita Terbaru</h2>

          <Link
            href="/berita"
            className="flex items-center gap-1 text-sm font-semibold text-red-600 hover:text-red-700"
          >
            Lihat Semua
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {latestNews.map((item) => (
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
      </section>

      <section className="bg-white py-10">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-6 border-b border-neutral-300 pb-3">
            <h2 className="text-2xl font-bold">Kategori</h2>
          </div>

          <div className="flex flex-wrap gap-3">
            {categories.length > 0 ? (
              categories.map((category) => (
                <Link
                  key={category}
                  href={`/berita?category=${category}`}
                  className="rounded-md border border-neutral-300 bg-white px-5 py-3 text-sm font-semibold hover:border-red-600 hover:text-red-600"
                >
                  {category}
                </Link>
              ))
            ) : (
              <p className="text-sm text-neutral-500">
                Belum ada kategori berita.
              </p>
            )}
          </div>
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
