import "./styles.css";

import { useEffect, useId, useState } from "react";

import { addDaily, getDaily, updateDaily, validateDaily } from "../../utils/api/daily_track";
import Button from "../Button/Button";
import Label from "../Label/Label";

const Field = ({ edit, field, label, value, onChange, errorText, fieldId }) => {
  if (!edit && field === "sleep_time") {
    return (
      <p className="stat-row">
        {label}: <span className="stat-value">{value != null ? `${value / 3600} ч` : "—"}</span>
      </p>
    );
  }

  if (!edit) {
    return (
      <p className="stat-row">
        {label}:{" "}
        {value === null || value === undefined || value === "" ? (
          <span className="field-empty">Требуется заполнить</span>
        ) : (
          <span className="stat-value">{value}</span>
        )}
      </p>
    );
  }

  return (
    <>
      <Label className="stat-row" htmlFor={fieldId(field)} text={label} errorText={errorText(field)} />
      <input id={fieldId(field)} type="text" value={value ?? ""} onChange={(e) => onChange(field, e.target.value)} />
    </>
  );
};

const DailyTrack = ({ date }) => {
  const [dailyTrack, setDailyTrack] = useState(null);
  const [draftTrack, setDraftTrack] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [edit, setEdit] = useState(false);

  const formId = useId();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getDaily(date);

        if (cancelled) {
          return;
        }

        const row = Array.isArray(data) ? (data[0] ?? null) : data;

        if (!row) {
          const created = await addDaily({ daily_date: date });

          if (cancelled) {
            return;
          }

          setDailyTrack(Array.isArray(created) ? (created[0] ?? null) : created);
        } else {
          setDailyTrack(row);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [date]);

  if (loading) {
    return <p className="daily-track__status">Загрузка...</p>;
  }

  if (error) {
    return <p className="daily-track__status daily-track__status--error">Ошибка: {error.message}</p>;
  }

  if (!dailyTrack) {
    return <p className="daily-track__status">Нет данных</p>;
  }

  const saveDaily = async () => {
    const newErrors = validateDaily(draftTrack);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      const updated = await updateDaily(draftTrack);
      updated["sleep_time"] = updated["sleep_time"] * 3600;
      setDailyTrack(updated);
      setEdit(false);
    } catch (err) {
      setErrors({ global: [err.message || "Ошибка сохранения"] });
    }
  };

  const startEdit = () => {
    setDraftTrack({ ...dailyTrack });
    setErrors({});
    setEdit(true);
  };

  const fields = [
    { field: "steps", label: "Шаги" },
    { field: "calories", label: "Калории" },
    { field: "sleep_time", label: "Время сна (в часах)" },
  ];

  return (
    <div className="daily-track">
      <p className="daily-track__title">Ваша дневная статистика: </p>
      <p className="stat-row">
        Дата: <span className="stat-value">{new Date(dailyTrack.daily_date).toLocaleDateString()}</span>
      </p>
      {fields.map(({ field, label }) => (
        <Field
          key={field}
          field={field}
          label={label}
          value={edit ? draftTrack[field] : dailyTrack[field]}
          edit={edit}
          onChange={(f, v) => setDraftTrack((d) => ({ ...d, [f]: v }))}
          errorText={(key) => errors[key]?.join(" ") ?? ""}
          fieldId={(f) => `${formId}-${f}`}
        />
      ))}
      <div className="daily-track__actions">
        <Button type="primary" onClick={startEdit}>
          Изменить
        </Button>
        {edit && (
          <Button type="success" onClick={saveDaily}>
            Сохранить
          </Button>
        )}
      </div>
    </div>
  );
};

export default DailyTrack;
