import React from "react";
import { projects } from "../constants";
import { AiFillGithub } from "react-icons/ai";
import { BsArrowUpRight, BsLink45Deg } from "react-icons/bs";

const Project = (props) => {
  return (
    <article className="panel panel-hover flex h-full flex-col overflow-hidden">
      <div className="flex items-start gap-5 border-b border-white/10 bg-white/5 p-5">
        <img
          className="logo-mark h-16 w-16 flex-shrink-0 rounded-[18px] object-contain p-2"
          src={props.image}
          alt={props.title}
        />
        <div>
          <h3 className="font-poppins text-2xl font-black text-white">
            {props.title}
          </h3>
          <div className="mt-3 flex flex-wrap gap-3">
            {props.stack.map((tech) => (
              <span
                key={tech.id}
                className="tooltip inline-flex text-[18px] text-white/56 hover:text-[#b9fbc0]"
              >
                {React.createElement(tech.icon)}
                <span className="tooltiptext">{tech.name}</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-[15px] leading-7 text-white/68">{props.content}</p>

        <div className="mt-6 flex gap-3">
          {props.github ? (
            <a
              href={props.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/8 px-4 py-2 font-poppins text-sm font-bold text-white hover:border-[#b9fbc0] hover:text-[#b9fbc0]"
            >
              <AiFillGithub /> Code
            </a>
          ) : (
            ""
          )}
          {props.link ? (
            <a
              href={props.link}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#b9fbc0] px-4 py-2 font-poppins text-sm font-bold text-[#05100f] hover:bg-white"
            >
              <BsLink45Deg /> Visit <BsArrowUpRight />
            </a>
          ) : (
            ""
          )}
        </div>
      </div>
    </article>
  );
};

const Projects = () => {
  return (
    <section id="projects" className="section-wrap">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Selected work</p>
          <h2 className="section-title">Selected engineering work.</h2>
        </div>
        <p className="max-w-[440px] text-[15px] leading-7 text-white/62">
          Full-stack tools, data-heavy workflows, and systems projects with enough
          detail to show how they were built.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
        {projects.map((project) => (
          <Project key={project.id} {...project} />
        ))}
      </div>
    </section>
  );
};

export default Projects;
