"use client";

import Link from "next/link";
import { Newspaper, Search, User } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Newspaper size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Fakta Nusantara
            </h1>
            <p className="text-xs text-slate-500">Portal Berita Digital</p>
          </div>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-slate-700 md:flex">
          <Link href="/" className="hover:text-blue-600">
            Beranda
          </Link>
          <Link href="/berita" className="hover:text-blue-600">
            Berita
          </Link>
        </div>
      </div>
    </nav>
  );
}
