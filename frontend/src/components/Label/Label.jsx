import "./styles.css";

const Label = ({ htmlFor, text, errorText, className = "label" }) => (
  <label className={className} htmlFor={htmlFor}>
    <span className={`${className}-text`}>{text}</span>
    {errorText && <span className={`${className}-error`}>* {errorText}</span>}
  </label>
);

export default Label;
