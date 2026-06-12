import { extraCurricular } from "../constants";

const ExtraCurricularCard = (props) => {
  return (
    <article className="panel panel-hover p-6">
      <div className="flex items-start gap-4">
        <img
          src={props.logo}
          alt={props.organisation}
          className="logo-mark h-12 w-12 rounded-[16px] object-contain p-2"
        />
        <div>
          <h3 className="font-poppins text-lg font-black text-white">
            {props.organisation}
          </h3>
          <p className="mt-1 font-poppins text-sm font-semibold text-white/70">
            {props.title}
          </p>
          <p className="mt-1 font-poppins text-xs font-bold text-[#b9fbc0]">
            {props.duration}
          </p>
        </div>
      </div>

      <ul className="mt-5 space-y-2 text-[14px] leading-7 text-white/66">
        {props.content.map((info, index) => (
          <li key={`${props.organisation}-${index}`}>{info.text}</li>
        ))}
      </ul>
    </article>
  );
};

const ExtraCurricular = () => {
  return (
    <section id="extraCurricular" className="section-wrap">
      <p className="section-kicker">Other experience</p>
      <h2 className="section-title">Range beyond the core stack.</h2>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {extraCurricular.map((card) => (
          <ExtraCurricularCard key={card.organisation} {...card} />
        ))}
      </div>
    </section>
  );
};

export default ExtraCurricular;
