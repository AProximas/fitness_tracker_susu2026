import { useId } from "react";

import Label from "../Label/Label.jsx";

import "./styles.css";

const MeasureForm = ({ measure, errors = {}, onChange }) => {
  const formId = useId();

  const setField = (key) => (e) => onChange(key, e.target.value);
  const errorText = (key) => errors[key]?.join(" ");
  const fieldId = (key) => `${formId}-${key}`;

  return (
    <div className="measure-form-container">
      <Label
        htmlFor={fieldId("measured_at")}
        text="Время измерения (по умолчанию - сейчас)"
        errorText={errorText("measured_at")}
      />
      <input
        id={fieldId("measured_at")}
        className="measure-input"
        type="time"
        value={measure.measured_at ?? ""}
        onChange={setField("measured_at")}
      />
      <Label htmlFor={fieldId("pulse")} text="Пульс" errorText={errorText("pulse")} />
      <input
        id={fieldId("pulse")}
        className="measure-input"
        type="text"
        value={measure.pulse ?? ""}
        onChange={setField("pulse")}
      />
    </div>
  );
};

export default MeasureForm;
