// styles is a prop
import React from "react";
const Button = ({ styles, text, icon }) => {
  const classNames = `inline-flex items-center justify-center gap-2 py-3 px-4 bg-blue-gradient font-poppins font-semibold text-[12px] text-primary outline-none ${styles ?? ''} rounded transition-transform hover:-translate-y-0.5`

  return (
    icon ? (
      <button
        type="button"
        className={classNames}
    >
        {React.createElement(icon)}{text}
      </button>
    ) : (
      <button
        type="button"
        className={classNames}
      >
        {text}
      </button>
    )
  )
};

export default Button;
