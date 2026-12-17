import Link from "next/link";
import Image from "next/image";

const FOOTER_LINKS = {
  Markets: [
    { label: "All Exchanges", href: "/markets" },
    { label: "Indices", href: "/markets?tab=indices" },
    { label: "Top Gainers", href: "/markets?tab=gainers" },
    { label: "Top Losers", href: "/markets?tab=losers" },
    { label: "Watchlist", href: "/markets?tab=watchlist" },
  ],
  News: [
    { label: "Latest", href: "/news" },
    { label: "Breaking", href: "/news?cat=breaking" },
    { label: "Markets", href: "/news?cat=markets" },
    { label: "Economy", href: "/news?cat=economy" },
    { label: "Opinion", href: "/news?cat=opinion" },
  ],
  Data: [
    { label: "Currencies", href: "/currencies" },
    { label: "Economies", href: "/economies" },
    { label: "Business Profiles", href: "/profiles" },
    { label: "Deals", href: "/profiles?tab=deals" },
  ],
  Company: [
    { label: "About", href: "/about" },
    { label: "Careers", href: "/careers" },
    { label: "Contact", href: "/contact" },
    { label: "Advertise", href: "/advertise" },
    { label: "API", href: "/api-docs" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-white border-t border-surface-200 mt-6">
      <div className="w-full px-3 lg:px-5">
        {/* Links grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 py-8">
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section}>
              <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-3">
                {section}
              </h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-ink-600 hover:text-brand-600 transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="border-t border-surface-200 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Image
              src="/favicon.png"
              alt="Afconomy"
              width={24}
              height={24}
              className="w-6 h-6 rounded object-contain"
            />
            <span className="text-sm text-ink-500">
              &copy; {new Date().getFullYear()} Afconomy. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-ink-400">
            <Link href="/terms" className="hover:text-ink-600 transition-colors">Terms</Link>
            <Link href="/privacy" className="hover:text-ink-600 transition-colors">Privacy</Link>
            <Link href="/disclaimer" className="hover:text-ink-600 transition-colors">Disclaimer</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
