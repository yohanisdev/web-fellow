"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type IconName = "home" | "about" | "resources" | "leaders" | "bible" | "signin";

const groups: { title: string; links: { href: string; label: string; icon: IconName }[] }[] = [
    {
        title: "Start here",
        links: [
            { href: "/", label: "Home", icon: "home" },
            { href: "/about", label: "About us", icon: "about" },
        ],
    },
    {
        title: "Explore",
        links: [
            { href: "/resources", label: "Resources", icon: "resources" },
            { href: "/leaders", label: "Leaders", icon: "leaders" },
            { href: "/bible", label: "Bible", icon: "bible" },
        ],
    },
];

function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
    const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

    return (
        <svg aria-hidden="true" viewBox="0 0 24 24" className={className} {...common}>
            {name === "home" && <><path d="m3.5 10 8.5-7 8.5 7" /><path d="M5.5 9v11h13V9M9 20v-6h6v6" /></>}
            {name === "about" && <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>}
            {name === "resources" && <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z" /><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8M8 10h8" /></>}
            {name === "leaders" && <><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16 5.5a3 3 0 0 1 0 5.8M17 14.5a5 5 0 0 1 3.5 4.8" /></>}
            {name === "bible" && <><path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h6v17H6a2.5 2.5 0 0 0-2.5 2zM20.5 5.5A2.5 2.5 0 0 0 18 3h-6v17h6a2.5 2.5 0 0 1 2.5 2z" /><path d="M8 7h1M15 7h1" /></>}
            {name === "signin" && <><path d="M13.5 4H20v16h-6.5M3 12h12M10 7l5 5-5 5" /></>}
        </svg>
    );
}

function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
    return (
        <svg aria-hidden="true" className={`${className} shrink-0`} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 740">
            <circle cx="370" cy="370" r="370" fill="#111b2d" />
            <g fill="#d6a019" transform="translate(-151 -177)">
                <path d="M673.58 552.24 637.72 509a3.58 3.58 0 0 1-.82-2.28V403.57a3.57 3.57 0 0 1 3.58-3.57h104.85a3.57 3.57 0 0 1 3.57 3.57v173.74a3.56 3.56 0 0 1-1.31 2.76l-36.85 30.15a3.58 3.58 0 0 1-5.84-2.76V492.57a3.57 3.57 0 0 1 3.58-3.57h26.42V464.6a3.57 3.57 0 0 0-3.57-3.58h-22.85a3.57 3.57 0 0 1-3.58-3.57v-27.88a3.57 3.57 0 0 0-3.57-3.57h-17.85a3.57 3.57 0 0 0-3.58 3.57v27.88a3.57 3.57 0 0 1-3.57 3.57h-20.85a3.58 3.58 0 0 0-3.58 3.58v20.83a3.57 3.57 0 0 0 3.58 3.57h20.85a3.57 3.57 0 0 1 3.57 3.57V550a3.57 3.57 0 0 1-10.42 2.24Z" />
                <path d="M650.4 598.5a243.32 243.32 0 0 0-64-21c-29.78-5.36-57.73-5.7-75.5-3.5-56.67-84.67-110.83-167.83-167.5-252.5 17.4-7.2 62.07-22.95 118-12a205.55 205.55 0 0 1 92 44 113.56 113.56 0 0 1 24-16c10.69-5.29 21.53-8.52 37-11 29.48-4.72 57.73-3.81 78-2l7 22a220.58 220.58 0 0 0-42-7c-12.14-.83-27.86-1.91-47 2a142.6 142.6 0 0 0-53 23l35 67-49-70a273.2 273.2 0 0 0-169-23l152 219a155.22 155.22 0 0 1 48 2c38.66 7.65 64.38 27.94 76.5 39Z" />
                <path d="M620.9 611c-15.64-4.58-43.38-10.39-71-10-26.24.37-48.35 4.8-63.5 9.5l-201-262 60-2-29 10 185 232a128.56 128.56 0 0 1 43-5c35.05-.08 65.6 17.5 76.5 27.5Z" />
            </g>
        </svg>
    );
}

export default function Navbar() {
    const [isExpanded, setIsExpanded] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const pathname = usePathname();
    const isActive = (href: string) => href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

    const desktopLink = (href: string, label: string, icon: IconName) => {
        const active = isActive(href);
        return (
            <Link
                key={href}
                href={href}
                title={isExpanded ? undefined : label}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`group/navitem relative flex h-12 items-center rounded-2xl transition-[background-color,color,transform] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none ${isExpanded ? "gap-3 px-3" : "justify-center px-0"} ${active ? "bg-white text-zinc-950 shadow-sm" : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"}`}
            >
                <Icon name={icon} className="h-5 w-5 shrink-0" />
                <span className={`overflow-hidden whitespace-nowrap text-sm font-medium transition-[width,opacity,transform] duration-300 motion-reduce:transition-none ${isExpanded ? "w-36 translate-x-0 opacity-100" : "w-0 -translate-x-1 opacity-0"}`}>
                    {label}
                </span>
            </Link>
        );
    };

    return (
        <div
            onMouseEnter={() => setIsExpanded(true)}
            onMouseLeave={() => setIsExpanded(false)}
            onFocusCapture={() => setIsExpanded(true)}
            onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsExpanded(false);
            }}
            className="w-full shrink-0 lg:sticky lg:top-0 lg:h-screen lg:w-[var(--sidebar-width)] lg:transition-[width] lg:duration-300 lg:ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:lg:transition-none"
            style={{ "--sidebar-width": isExpanded ? "272px" : "92px" } as React.CSSProperties}
        >
            <aside aria-label="Site navigation" className="mx-3 my-4 hidden h-[calc(100%-2rem)] flex-col rounded-[2rem] border border-white/[0.07] bg-[#08090c] p-3 text-white shadow-[0_24px_70px_-28px_rgba(0,0,0,0.65)] lg:flex">
                <Link href="/" aria-label="JUAC EvaSUE Fellowship home" className={`flex h-14 shrink-0 items-center rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isExpanded ? "gap-3 px-2" : "justify-center px-0"}`}>
                    <LogoMark />
                    <span className={`min-w-0 overflow-hidden whitespace-nowrap transition-[width,opacity] duration-300 motion-reduce:transition-none ${isExpanded ? "w-40 opacity-100" : "w-0 opacity-0"}`}>
                        <span className="block text-sm font-semibold tracking-tight text-white">JUAC EvaSUE</span>
                        <span className="mt-0.5 block text-[11px] text-zinc-500">Fellowship</span>
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setIsExpanded((expanded) => !expanded)}
                    aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
                    aria-expanded={isExpanded}
                    className={`mt-3 flex h-10 shrink-0 items-center rounded-xl text-xs font-medium text-zinc-500 transition-colors hover:bg-white/[0.07] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isExpanded ? "justify-between px-3" : "justify-center"}`}
                >
                    {isExpanded && <span>Collapse menu</span>}
                    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${isExpanded ? "rotate-0" : "rotate-180"}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m14 18-6-6 6-6" /></svg>
                </button>

                <nav aria-label="Main navigation" className="mt-5 flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overflow-x-visible">
                    {groups.map((group) => (
                        <section key={group.title} aria-label={group.title}>
                            <h2 className={`mb-2 overflow-hidden px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600 transition-[height,opacity] duration-200 ${isExpanded ? "h-5 opacity-100" : "h-0 opacity-0"}`}>
                                {group.title}
                            </h2>
                            <div className="flex flex-col gap-1">
                                {group.links.map(({ href, label, icon }) => desktopLink(href, label, icon))}
                            </div>
                        </section>
                    ))}
                </nav>

                <div className="mt-4 border-t border-white/[0.08] pt-3">
                    {desktopLink("/admin", "Sign in", "signin")}
                </div>
            </aside>

            <div className="sticky top-0 z-50 px-3 pt-3 lg:hidden" onKeyDown={(event) => {
                if (event.key === "Escape") setIsMobileMenuOpen(false);
            }}>
                <div className="rounded-[1.5rem] border border-white/[0.08] bg-[#08090c] p-3 text-white shadow-[0_16px_44px_-20px_rgba(0,0,0,0.7)]">
                    <div className="flex h-11 items-center justify-between gap-3">
                        <Link href="/" aria-label="JUAC EvaSUE Fellowship home" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                            <LogoMark className="h-9 w-9" />
                            <span className="truncate text-sm font-semibold tracking-tight">JUAC EvaSUE <span className="text-zinc-400">Fellowship</span></span>
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsMobileMenuOpen((open) => !open)}
                            aria-label={isMobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-navigation-links"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                                {isMobileMenuOpen ? <path d="m6 6 12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
                            </svg>
                        </button>
                    </div>
                    <div className={`grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none ${isMobileMenuOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                        <nav id="mobile-navigation-links" aria-label="Mobile navigation" aria-hidden={!isMobileMenuOpen} className="min-h-0 overflow-hidden">
                            <div className="mt-3 border-t border-white/[0.08] pt-3">
                                {groups.map((group) => (
                                    <section key={group.title} aria-label={group.title} className="mb-4">
                                        <h2 className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">{group.title}</h2>
                                        <div className="flex flex-col gap-1">
                                            {group.links.map(({ href, label, icon }) => {
                                                const active = isActive(href);
                                                return (
                                                    <Link key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} tabIndex={isMobileMenuOpen ? 0 : -1} aria-current={active ? "page" : undefined} className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active ? "bg-white text-zinc-950" : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"}`}>
                                                        <Icon name={icon} className="h-5 w-5 shrink-0" />
                                                        <span>{label}</span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </section>
                                ))}
                                <Link href="/admin" onClick={() => setIsMobileMenuOpen(false)} tabIndex={isMobileMenuOpen ? 0 : -1} aria-current={isActive("/admin") ? "page" : undefined} className={`flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isActive("/admin") ? "bg-white text-zinc-950" : "text-zinc-400 hover:bg-white/[0.08] hover:text-white"}`}>
                                    <Icon name="signin" className="h-5 w-5 shrink-0" />
                                    <span>Sign in</span>
                                </Link>
                            </div>
                        </nav>
                    </div>
                </div>
            </div>
        </div>
    );
}
