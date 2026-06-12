import React from "react";
import { experiences, skills } from "../constants";

const SkillGroup = ({ title, items }) => (
  <div className="panel panel-hover p-5">
    <h3 className="font-poppins text-lg font-bold text-white">{title}</h3>
    <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="flex items-center gap-3 rounded-full border border-white/10 bg-white/6 px-3 py-3 backdrop-blur"
        >
          <span className="text-[20px] text-[#b9fbc0]">
            {React.createElement(item.icon)}
          </span>
          <span className="font-poppins text-xs font-semibold text-white/70">
            {item.name}
          </span>
        </div>
      ))}
    </div>
  </div>
);

const ExperienceCard = ({ organisation, logo, positions }) => (
  <article className="panel p-6">
    <div className="flex items-center gap-4 border-b border-white/10 pb-5">
      <img
        src={logo}
        alt={organisation}
        className="logo-mark h-12 w-12 rounded-[16px] object-contain p-2"
      />
      <h3 className="font-poppins text-xl font-bold text-white">
        {organisation}
      </h3>
    </div>

    <div className="mt-6 space-y-7">
      {positions.map((position) => (
        <div key={`${organisation}-${position.title}`}>
          <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
            <h4 className="font-poppins text-lg font-bold text-white">
              {position.title}
            </h4>
            <p className="font-poppins text-sm font-bold text-[#b9fbc0]">
              {position.duration}
            </p>
          </div>
          <ul className="mt-3 space-y-2">
            {position.content.map((info, index) => (
              <li
                key={`${position.title}-${index}`}
                className="text-[15px] leading-7 text-white/66"
              >
                {info.text}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </article>
);

const SkillsAndExperience = () => {
  return (
    <section id="skills" className="section-wrap">
      <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr]">
        <div>
          <p className="section-kicker">Experience</p>
          <h2 className="section-title">Craft, systems, and shipped work.</h2>
          <p className="section-subtitle">
            A practical stack across backend systems, AI applications, cloud infrastructure,
            and product interfaces that need to feel polished.
          </p>
          <div className="mt-8 grid gap-4">
            {skills.map((skill) => (
              <SkillGroup key={skill.title} {...skill} />
            ))}
          </div>
        </div>

        <div className="grid gap-5">
          {experiences.map((exp) => (
            <ExperienceCard key={exp.organisation} {...exp} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SkillsAndExperience;
