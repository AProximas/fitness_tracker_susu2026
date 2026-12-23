import { apiAddress, getToken, getUserId } from "./api.js";

const taskRoute = apiAddress + "/user_tasks";
const taskFields = "id,user_id,steps,calories,sleep_time";

export const getTask = async () => {
  const params = new URLSearchParams({ user_id: `eq.${getUserId()}`, select: taskFields, limit: "1" });

  const res = await fetch(`${taskRoute}?${params}`, { headers: { Authorization: `Bearer ${getToken()}` } });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const [task] = await res.json();

  return task;
};

const taskPayload = ({ steps, calories, sleep_time }) => ({
  user_id: getUserId(),
  steps,
  calories,
  sleep_time: sleep_time * 3600,
});

export const addTask = async (task) => {
  const res = await fetch(taskRoute, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(taskPayload(task)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};

export const updateTask = async (task) => {
  const params = new URLSearchParams({ user_id: `eq.${getUserId()}` });

  const res = await fetch(`${taskRoute}?${params}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(taskPayload(task)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return task;
};

export const validateTask = (task) => {
  const errors = {};

  const steps = String(task.steps ?? "").trim();
  const sleep_time = String(task.sleep_time ?? "").trim();
  const calories = String(task.calories ?? "").trim();

  // Шаги
  if (steps === "") {
    errors["steps"] = ["Шаги должны быть заполнены"];
  } else if (Number.isNaN(Number(steps))) {
    errors["steps"] = ["Шаги должны быть числом"];
  } else if (Number(steps) < 0) {
    errors["steps"] = ["Шаги не могут быть отрицательными"];
  }

  // Время сна
  if (sleep_time === "") {
    errors["sleep_time"] = ["Время сна должно быть заполнено"];
  } else if (Number.isNaN(Number(sleep_time))) {
    errors["sleep_time"] = ["Время сна должно быть числом"];
  } else if (Number(sleep_time) < 0) {
    errors["sleep_time"] = ["Время сна не может быть отрицательным"];
  }

  // Калории
  if (calories === "") {
    errors["calories"] = ["Калории должны быть заполнены"];
  } else if (Number.isNaN(Number(calories))) {
    errors["calories"] = ["Калории должны быть числом"];
  } else if (Number(calories) < 0) {
    errors["calories"] = ["Калории не могут быть отрицательными"];
  }

  return errors;
};
