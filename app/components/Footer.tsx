"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faShieldAlt, faGlobe, faHeart, faArrowRight, faArrowLeft, faMapMarkerAlt, faEnvelope } from "@fortawesome/free-solid-svg-icons";
import Link from "next/link";
import Image from "next/image";

const FOOTER_LINKS = [
  { name: "البث المباشر", href: "/live" },
  { name: "الدوريات", href: "/leagues" },
  { name: "الإحصائيات", href: "/stats" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/40 bg-slate-900/50 backdrop-blur-sm">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          {/* Brand */}
          <div className="text-center sm:text-right">
            <Link href="/" className="flex items-center gap-2 justify-center sm:justify-start group mb-2">
              <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center overflow-hidden p-0.5">
                <Image src="/logo.png" alt="Aftash Logo" width={36} height={36} className="object-contain" />
              </div>
              <span className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors">الافتش</span>
            </Link>
            <p className="text-xs text-slate-500 max-w-xs">منصتك الأولى لمتابعة كرة القدم — بث مباشر وإحصائيات لحظية.</p>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-5 flex-wrap justify-center">
            {FOOTER_LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="text-xs text-slate-400 hover:text-emerald-400 font-bold transition-colors">
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800/30 text-center">
          <p className="text-[10px] text-slate-600">
            © {new Date().getFullYear()} الافتش — جميع الحقوق محفوظة. البيانات مقدمة من API-Football.
          </p>
        </div>
      </div>
    </footer>
  );
}
