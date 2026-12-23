import { useState } from "react";

import "./styles.css";

import Button from "../../components/Button/Button.jsx";

const emptyFilters = { date: "" };

const MeasureFilters = ({ onApply }) => {
  const [draft, setDraft] = useState(emptyFilters);

  const setField = (field) => (e) => setDraft((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="table-filters">
      <div className="table-inputs">
        <div className="date-search">
          <input placeholder="Дата" type="date" value={draft.date} onChange={setField("date")} />
        </div>
      </div>
      <Button type="secondary" onClick={() => onApply(draft)}>
        Применить фильтр
      </Button>
    </div>
  );
};

export default MeasureFilters;
