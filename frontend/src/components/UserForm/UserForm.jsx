import { useId } from "react";

import Label from "../Label/Label.jsx";

import "./styles.css";

const UserForm = ({ user, errors = {}, onChange }) => {
  const formId = useId();

  const setField = (key) => (e) => onChange(key, e.target.value);
  const errorText = (key) => errors[key]?.join(" ");
  const fieldId = (key) => `${formId}-${key}`;

  return (
    <div className="user-form-container">
      <div className="user-form-field">
        <Label htmlFor={fieldId("login")} text="Логин" errorText={errorText("login")} />
        <input
          className="user-form-input"
          id={fieldId("login")}
          type="text"
          value={user.login ?? ""}
          onChange={setField("login")}
        />
      </div>

      <div className="user-form-field">
        <Label htmlFor={fieldId("password")} text="Пароль" errorText={errorText("password")} />
        <input
          className="user-form-input"
          id={fieldId("password")}
          type="password"
          value={user.password ?? ""}
          onChange={setField("password")}
        />
      </div>

      <div className="user-form-field">
        <Label htmlFor={fieldId("full_name")} text="Имя Фамилия Отчество" errorText={errorText("full_name")} />
        <input
          className="user-form-input"
          id={fieldId("full_name")}
          type="text"
          value={user.full_name ?? ""}
          onChange={setField("full_name")}
        />
      </div>

      <div className="user-form-field">
        <Label htmlFor={fieldId("birth_date")} text="Дата рождения" errorText={errorText("birth_date")} />
        <input
          className="user-form-input"
          id={fieldId("birth_date")}
          type="date"
          value={user.birth_date ?? ""}
          onChange={setField("birth_date")}
        />
      </div>
    </div>
  );
};

export default UserForm;
