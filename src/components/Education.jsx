import { educationList } from "../constants";

const EducationCard = ({ icon, title, degree, duration, content1, content2 }) => (
  <article className="panel panel-hover p-6">
    <div className="flex items-start gap-4">
      <img
        src={icon}
        alt={title}
        className="logo-mark h-14 w-14 rounded-[16px] object-contain p-2"
      />
      <div>
        <h3 className="font-poppins text-xl font-black text-white">
          {title}
        </h3>
        <p className="mt-1 font-poppins text-[15px] font-semibold text-white/70">
          {degree}
        </p>
        <p className="mt-1 font-poppins text-sm font-bold text-[#b9fbc0]">
          {duration}
        </p>
      </div>
    </div>
    <div className="mt-5 space-y-2 text-[15px] leading-7 text-white/66">
      <p>{content1}</p>
      {content2 ? <p>{content2}</p> : ""}
    </div>
  </article>
);

const Education = () => {
  return (
    <section id="education" className="section-wrap">
      <p className="section-kicker">Education</p>
      <h2 className="section-title">Built on engineering fundamentals.</h2>
      <div className="mt-10 grid gap-5 lg:grid-cols-2">
        {educationList.map((education) => (
          <EducationCard key={education.id} {...education} />
        ))}
      </div>
    </section>
  );
};

export default Education;
