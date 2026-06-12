import React from "react";
import { socialMedia, aboutMe, resumeLink, repoLink, callToAction } from "../constants";
import { AiFillGithub, AiFillLinkedin, AiOutlineFileText } from "react-icons/ai";

const Footer = () => (
  <footer id="contactMe" className="border-t border-white/60 bg-[#14211f] text-white">
    <div className="section-wrap grid gap-8 py-14 md:grid-cols-[1fr_auto] md:items-center">
      <div>
        <p className="section-kicker">Contact</p>
        <h2 className="mt-3 font-poppins text-4xl font-black leading-tight text-white md:text-5xl">
          Let us build something useful.
        </h2>
        <p className="mt-4 max-w-[640px] text-[15px] leading-7 text-white/70">
          {aboutMe.tagLine}
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={callToAction}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-poppins text-sm font-bold text-[#14211f]"
          >
            <AiFillLinkedin /> LinkedIn
          </a>
          <a
            href={repoLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 font-poppins text-sm font-bold text-white"
          >
            <AiFillGithub /> GitHub
          </a>
          <a
            href={resumeLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3 font-poppins text-sm font-bold text-white"
          >
            <AiOutlineFileText /> Resume
          </a>
        </div>
      </div>

      <div className="flex gap-4 md:justify-end">
        {socialMedia.map((social) => (
          <a
            href={social.link}
            target="_blank"
            rel="noreferrer"
            key={social.id}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-xl text-white transition-colors hover:bg-white hover:text-[#14211f]"
            aria-label={social.link}
          >
            {React.createElement(social.icon)}
          </a>
        ))}
      </div>
    </div>
  </footer>
);

export default Footer;
