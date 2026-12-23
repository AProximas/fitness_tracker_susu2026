import { useState } from "react";

import EditPanel from "../../components/EditPanel/EditPanel.jsx";
import Label from "../../components/Label/Label.jsx";

import "./styles.css";

const roles = [
  { value: "app_user", label: "Пользователь" },
  { value: "app_admin", label: "Администратор" },
];

const EditDictionaryValue = ({ item, api, onUpdate }) => {
  const [role, setRole] = useState(item.role ?? "app_user");
  const [roleError, setRoleError] = useState("");
  const [saveError, setSaveError] = useState("");

  const save = () => {
    if (!role) {
      setRoleError("Выберите роль");
      return;
    }

    setRoleError("");
    setSaveError("");

    api
      .update(item.id, { role })
      .then(onUpdate)
      .catch((e) => setSaveError(e.message));
  };

  const remove = () => {
    setSaveError("");
    api
      .remove(item.id)
      .then(onUpdate)
      .catch((e) => setSaveError(e.message));
  };

  return (
    <EditPanel title="Редактирование пользователя" error={saveError} onSave={save} onDelete={remove}>
      <div className="edit-role-field">
        <Label htmlFor="user-role" text="Роль" errorText={roleError} />
        <select id="user-role" className="edit-role-select" value={role} onChange={(e) => setRole(e.target.value)}>
          {roles.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </select>
      </div>
    </EditPanel>
  );
};

export default EditDictionaryValue;
