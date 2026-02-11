import {
  DribbbleIcon,
  LinkedinIcon,
  TwitterIcon,
  YoutubeIcon,
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const footerData = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/features" },
      { name: "Pricing", href: "/pricing" },
      { name: "Templates", href: "/templates" },
      { name: "Updates", href: "/updates" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About us", href: "/about" },
      { name: "Careers", href: "/careers" },
      { name: "Blog", href: "/blog" },
      { name: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Help Center", href: "/help" },
      { name: "Documentation", href: "/docs" },
      { name: "Community", href: "/community" },
      { name: "Support", href: "/support" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="flex flex-col md:flex-row justify-between gap-8 md:gap-16 py-8 px-6 md:px-16 lg:px-24 xl:px-32 text-[13px] text-white glass">

      {/* LEFT SIDE */}
      <motion.div
        className="flex flex-col md:flex-row flex-wrap items-start gap-8 md:gap-24"
        initial={{ x: -150, opacity: 0 }}   // start off-screen
        animate={{ x: 0, opacity: 1 }}      // animate to final position
        transition={{ type: "spring", stiffness: 280, damping: 70 }}
      >
        {/* LOGO */}
        <a href="/" className="mb-4 md:mb-0">
          <img
            src="/assets/logo.png"
            alt="Tumble logo"
            className="h-8 object-contain brightness-200"
          />
        </a>

        {/* LINKS */}
        {footerData.map((section, index) => (
          <div key={index} className="min-w-[120px]">
            <p className="font-semibold text-white">{section.title}</p>
            <ul className="mt-2 space-y-1 text-slate-300">
              {section.links.map((link, idx) => (
                <li key={idx}>
                  <Link
                    to={link.href}
                    className="hover:text-pink-500 transition"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </motion.div>

      {/* RIGHT SIDE */}
      <motion.div
        className="flex flex-col items-center md:items-end text-center md:text-right gap-3 text-slate-300"
        initial={{ x: 150, opacity: 0 }}   // start off-screen
        animate={{ x: 0, opacity: 1 }}     // animate to final position
        transition={{ type: "spring", stiffness: 280, damping: 70 }}
      >
        <p className="max-w-xs">
          Making every customer feel valued — no matter the size of your audience.
        </p>

        {/* SOCIAL ICONS */}
        <div className="flex items-center gap-3 mt-2">
          <a href="https://dribbble.com" target="_blank" rel="noreferrer">
            <DribbbleIcon className="w-5 h-5 hover:text-pink-500 transition" />
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noreferrer">
            <LinkedinIcon className="w-5 h-5 hover:text-pink-500 transition" />
          </a>
          <a href="https://x.com" target="_blank" rel="noreferrer">
            <TwitterIcon className="w-5 h-5 hover:text-pink-500 transition" />
          </a>
          <a href="https://youtube.com" target="_blank" rel="noreferrer">
            <YoutubeIcon className="w-6 h-6 hover:text-pink-500 transition" />
          </a>
        </div>

        {/* COPYRIGHT */}
        <p className="mt-3 text-slate-400 text-sm">
          © {new Date().getFullYear()} <span className="text-white">Tumble</span>
        </p>
      </motion.div>
    </footer>
  );
}
