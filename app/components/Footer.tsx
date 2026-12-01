import Link from "next/link";

const navigation = [
  {
    label: "Explore",
    links: [
      { href: "/jobs", label: "Find jobs" },
      { href: "/#categories", label: "Job categories" },
      { href: "/#featured", label: "Featured jobs" },
    ],
  },
  {
    label: "Account",
    links: [
      { href: "/dashboard", label: "My applications" },
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Sign up" },
    ],
  },
];

const linkStyle =
  "inline-block rounded-sm hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F3C69F]";

export default function Footer() {
  return (
    <footer className="bg-[#214E3D] text-[#F7F4EC]">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-8 py-10 sm:grid-cols-2 sm:py-12 lg:grid-cols-[1fr_24rem]">
          <div>
            <Link href="/" className={`${linkStyle} text-2xl font-extrabold tracking-tight`}>
              Job<span className="text-[#DCE7D8]">Hub</span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#DCE7D8]">
              Discover roles that fit your skills and track your applications in one place.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-6">
            {navigation.map(({ label, links }) => (
              <div key={label}>
                <h2 className="text-sm font-bold">{label}</h2>
                <ul className="mt-2 text-sm text-[#DCE7D8]">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className={`${linkStyle} py-2 hover:text-white`}>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <p className="border-t border-[#DCE7D8]/25 py-5 text-sm text-[#DCE7D8]">
          © {new Date().getFullYear()} JobHub
        </p>
      </div>
    </footer>
  );
}
