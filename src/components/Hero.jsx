import { aboutMe, callToAction, resumeLink } from "../constants";
import { heroNature, profilePic } from "../assets";
import { AiFillLinkedin, AiOutlineFileText } from "react-icons/ai";

const Hero = () => {
  return (
    <section
      id="home"
      className="hero-nature"
      style={{ "--hero-image": `url(${heroNature})` }}
    >
      <div className="section-wrap grid min-h-[calc(100vh-76px)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="max-w-[720px]">
          <p className="section-kicker text-[#b9fbc0]">Software engineer</p>
          <h1 className="mt-5 font-poppins text-[clamp(3rem,5.45vw,5.2rem)] font-black leading-[0.94] tracking-[0] text-white drop-shadow-[0_10px_28px_rgba(0,0,0,0.48)]">
            Hi there, I am Safwan Haque.
          </h1>
          <p className="mt-5 max-w-[620px] text-[18px] leading-8 text-white/88 drop-shadow-[0_3px_14px_rgba(0,0,0,0.55)]">
            I am a Computer Engineering student and IBM Guardium developer building
            secure AI, cloud, and fintech products with polished user experiences.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={callToAction}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#b9fbc0] px-6 py-4 font-poppins text-sm font-bold text-[#05100f] shadow-xl shadow-black/30 transition-transform hover:-translate-y-0.5"
            >
              <AiFillLinkedin /> Connect on LinkedIn
            </a>
            <a
              href={resumeLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/28 bg-white/8 px-6 py-4 font-poppins text-sm font-bold text-white backdrop-blur-sm transition-transform hover:-translate-y-0.5 hover:bg-white/14"
            >
              <AiOutlineFileText /> Resume
            </a>
          </div>
        </div>

        <div className="hero-profile justify-self-center lg:justify-self-end">
          <div className="hero-profile__image">
            <img src={profilePic} alt={aboutMe.name} />
          </div>
          <div className="hero-profile__card">
            <p className="font-poppins text-xs font-black uppercase tracking-[0.16em] text-[#b9fbc0]">
              Currently
            </p>
            <p className="mt-2 text-[15px] font-semibold leading-6 text-white/88">
              IBM Guardium Data Security co-op through Aug 2026, then
              Student-On-Call from Sep 2026 to Apr 2027.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
