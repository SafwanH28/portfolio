import styles from "../style";
import { arrowUp } from "../assets";
import { callToAction } from "../constants";

const LetsConnect = () => {
  return (
    <div
      className={`${styles.flexCenter} w-[112px] h-[112px] rounded-full bg-blue-gradient p-[2px] cursor-pointer transition-transform hover:-translate-y-1`}
      onClick={() => window.open(callToAction)}
    >
      <div
        className={`${styles.flexCenter} flex-col bg-primary w-[100%] h-[100%] rounded-full`}
      >
        <div className={`${styles.flexStart} flex-row`}>
          <p className="font-poppins font-medium text-[18px] leading-[23px]">
            <span className="text-gradient">Let's</span>
          </p>
          <img src={arrowUp} alt="arrowUp" className="w-[20px] h-[20px] " />
        </div>
        <div className={`${styles.flexStart} flex-row`}>
          <p className="font-poppins font-medium text-[16px] leading-[22px]">
            <span className="text-gradient">Connect</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LetsConnect;
