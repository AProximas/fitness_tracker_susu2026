import "./styles.css";

import { useEffect, useId, useState } from "react";

import { getDailyRange } from "../../utils/api/daily_track";
import { addTask, getTask, updateTask, validateTask } from "../../utils/api/user_tasks";
import Button from "../Button/Button";
import GoalProgressChart from "../GoalProgressChart/GoalProgressChart";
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

const UserTask = () => {
  const [task, setTask] = useState(null);
  const [draftTask, setDraftTask] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [edit, setEdit] = useState(false);
  const [dailyList, setDailyList] = useState([]);
  const [period, setPeriod] = useState(14);

  const formId = useId();

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const data = await getTask();

        if (cancelled) {
          return;
        }

        const row = Array.isArray(data) ? (data[0] ?? null) : data;
        setTask(row ?? null);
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
  }, []);

  useEffect(() => {
    if (!task) {
      return;
    }

    let cancelled = false;

    const loadRange = async () => {
      const to = new Date();
      const from = new Date();
      from.setDate(to.getDate() - period + 1);

      const fmt = (d) => {
        const pad = (n) => String(n).padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
      };

      try {
        const data = await getDailyRange(fmt(from), fmt(to));

        if (!cancelled) {
          setDailyList(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          setDailyList([]);
        }
      }
    };

    loadRange();

    return () => {
      cancelled = true;
    };
  }, [task, period]);

  if (loading) {
    return <p className="daily-track__status">Загрузка...</p>;
  }

  if (error) {
    return <p className="daily-track__status daily-track__status--error">Ошибка: {error.message}</p>;
  }

  const saveTask = async () => {
    const newErrors = validateTask(draftTask);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      const updated = task ? await updateTask({ ...draftTask, id: task.id }) : await addTask(draftTask);

      const row = Array.isArray(updated) ? (updated[0] ?? null) : updated;

      if (row) {
        setTask(row);
      }

      setEdit(false);
    } catch (err) {
      setErrors({ global: [err.message || "Ошибка сохранения"] });
    }
  };

  const startEdit = () => {
    setDraftTask(task ? { ...task } : {});
    setErrors({});
    setEdit(true);
  };

  const fields = [
    { field: "steps", label: "Цель по шагам" },
    { field: "calories", label: "Цель по калориям" },
    { field: "sleep_time", label: "Цель по сну (в часах)" },
  ];

  return (
    <div className="daily-track">
      <p className="daily-track__title">Ваша цель:</p>

      {!task && !edit && <p className="daily-track__status">Цель ещё не задана.</p>}

      {(task || edit) &&
        fields.map(({ field, label }) => (
          <Field
            key={field}
            field={field}
            label={label}
            value={edit ? draftTask[field] : task[field]}
            edit={edit}
            onChange={(f, v) => setDraftTask((d) => ({ ...d, [f]: v }))}
            errorText={(key) => errors[key]?.join(" ") ?? ""}
            fieldId={(f) => `${formId}-${f}`}
          />
        ))}

      {task && (
        <div className="goal-chart-wrapper">
          <GoalProgressChart dailyList={dailyList} task={task} />
          <div className="goal-chart-period">
            {[7, 14, 30].map((p) => (
              <Button key={p} onClick={() => setPeriod(p)}>
                {p} дн.
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="daily-track__actions">
        {!edit ? (
          <Button type="primary" onClick={startEdit}>
            {task ? "Изменить" : "Задать цель"}
          </Button>
        ) : (
          <>
            <Button type="success" onClick={saveTask}>
              Сохранить
            </Button>
            <Button type="secondary" onClick={() => setEdit(false)}>
              Отмена
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default UserTask;
