"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTv, faChartColumn, faTrophy, faBars, faXmark, faCircle } from "@fortawesome/free-solid-svg-icons";
import { useSelector } from "react-redux";
import { RootState } from "../../redux/store";

const NAV_LINKS = [
  { name: "البث المباشر", href: "/live", icon: faTv, color: "text-red-400", bg: "bg-red-500/10", hasLive: true },
  { name: "الدوريات", href: "/leagues", icon: faTrophy, color: "text-yellow-400", bg: "bg-yellow-500/10", hasLive: false },
  { name: "الإحصائيات", href: "/stats", icon: faChartColumn, color: "text-blue-400", bg: "bg-blue-500/10", hasLive: false },
];

export default function Header() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Get live match count for the badge
  const liveCount = useSelector((state: RootState) => state.matches.liveMatches.length);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 overflow-hidden ${
        isScrolled
          ? "bg-slate-900/95 backdrop-blur-2xl shadow-[0_4px_30px_rgba(0,0,0,0.5)] border-b border-slate-800/80 py-2.5"
          : "bg-slate-900/90 py-4 shadow-xl"
      }`}
    >
      {/* Background Logo Image */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-[0.05]" 
        style={{
          backgroundImage: "url('/logo.png')",
          backgroundSize: "contain",
          backgroundPosition: "center",
          backgroundRepeat: "repeat-x"
        }}
      />
      <div className="container mx-auto px-4 lg:px-8 relative z-10">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3 sm:gap-4 group relative z-50" aria-label="الصفحة الرئيسية - الأفتش">
            <div className="relative flex items-center justify-center w-14 h-14 rounded-full bg-white shadow-[0_0_20px_rgba(16,185,129,0.25)] transition-all duration-500 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] overflow-hidden">
              <Image src="/logo.png" alt="Aftash Logo" width={64} height={64} className="object-cover scale-[1.5]" priority />
            </div>
            <div className="flex flex-col justify-center">
              <span 
                className="text-3xl sm:text-4xl font-black tracking-widest drop-shadow-[0_2px_8px_rgba(0,0,0,0.7)] transition-all duration-300 leading-none pb-1"
                style={{ 
                  background: "linear-gradient(90deg, #14532d, #166534, #15803d, #16a34a, #22c55e, #10b981, #34d399, #4ade80, #86efac, #bbf7d0)", 
                  WebkitBackgroundClip: "text", 
                  WebkitTextFillColor: "transparent",
                }}
              >
                الأفتش
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2" aria-label="التنقل الرئيسي">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all duration-300 text-sm ${
                    isActive
                      ? `${link.bg} ${link.color} border border-current/20`
                      : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                  }`}
                >
                  <FontAwesomeIcon
                    icon={link.icon}
                    className={`text-sm transition-all duration-300 ${isActive ? link.color : "text-slate-400 group-hover:text-emerald-400"} group-hover:scale-110`}
                  />
                  {link.name}
                  {/* Live badge */}
                  {link.hasLive && liveCount > 0 && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-red-500/20 text-red-400 text-[10px] font-black">
                      <FontAwesomeIcon icon={faCircle} className="text-[4px] animate-pulse" />
                      {liveCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden relative z-50 w-10 h-10 flex items-center justify-center rounded-xl bg-slate-800/80 text-slate-300 hover:text-emerald-400 hover:bg-slate-700 transition-all duration-300"
            aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={mobileMenuOpen}
          >
            <FontAwesomeIcon icon={mobileMenuOpen ? faXmark : faBars} className="text-lg" />
            {/* Live badge on mobile hamburger */}
            {!mobileMenuOpen && liveCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[8px] font-black flex items-center justify-center animate-pulse">
                {liveCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`fixed inset-0 w-full h-screen bg-slate-900/98 backdrop-blur-2xl flex flex-col items-center justify-center gap-6 transition-all duration-500 ease-in-out md:hidden z-40 ${
            mobileMenuOpen
              ? "opacity-100 visible translate-y-0"
              : "opacity-0 invisible -translate-y-10 pointer-events-none"
          }`}
          role="dialog"
          aria-modal="true"
        >
          {NAV_LINKS.map((link, index) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`group flex items-center gap-4 px-8 py-4 rounded-2xl text-2xl font-black transition-all duration-300 hover:scale-105 w-72 ${
                  isActive
                    ? `${link.bg} ${link.color} border border-current/20`
                    : "text-slate-300 hover:text-white hover:bg-slate-800/60"
                }`}
                style={{ animationDelay: `${index * 80}ms` }}
              >
                <div className={`w-12 h-12 rounded-xl ${link.bg} flex items-center justify-center`}>
                  <FontAwesomeIcon icon={link.icon} className={`text-xl ${link.color}`} />
                </div>
                <div className="flex flex-col">
                  <span>{link.name}</span>
                  {link.hasLive && liveCount > 0 && (
                    <span className="text-xs text-red-400 font-bold">{liveCount} مباراة مباشرة</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
