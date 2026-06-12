import { useState } from "react";
import { close, menu } from "../assets";
import { navLinks } from "../constants";

const Navbar = () => {
  const [toggle, setToggle] = useState(false);

  return (
    <header className="glass-nav sticky top-0 z-50 border-b border-white/10">
      <nav className="mx-auto flex h-[76px] w-full max-w-[1180px] items-center justify-between px-5">
        <a href="#home" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#b9fbc0] font-poppins text-sm font-black text-[#05100f] shadow-lg shadow-black/30">
            SH
          </span>
          <span className="font-poppins text-[15px] font-bold text-white">
            Safwan Haque
          </span>
        </a>

        <ul className="hidden list-none items-center gap-8 md:flex">
          {navLinks.map((nav) => (
            <li
              key={nav.id}
              className="font-poppins text-[14px] font-semibold text-white/64 transition-colors hover:text-[#b9fbc0]"
            >
              <a href={`#${nav.id}`}>{nav.title}</a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/80 md:hidden"
          onClick={() => setToggle((prev) => !prev)}
          aria-label="Toggle menu"
        >
          <img
            src={toggle ? close : menu}
            alt=""
            className="h-5 w-5 object-contain"
          />
        </button>

        <div
          className={`${
            toggle ? "flex" : "hidden"
          } panel absolute right-5 top-[86px] w-[220px] p-4 md:hidden`}
        >
          <ul className="flex flex-1 list-none flex-col gap-4">
            {navLinks.map((nav) => (
              <li
                key={nav.id}
                className="font-poppins text-[14px] font-semibold text-white/82"
              >
                <a href={`#${nav.id}`} onClick={() => setToggle(false)}>
                  {nav.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
