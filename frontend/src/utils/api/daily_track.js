import { apiAddress, getToken, getUserId } from "./api.js";

const dailyRoute = apiAddress + "/daily_track";
const dailyFields = "id,user_id,daily_date,steps,calories,sleep_time,avg_pulse";

export const getDaily = async (date) => {
  const params = new URLSearchParams({ 
    daily_date: `eq.${date}`,
    user_id: `eq.${getUserId()}`,
    select: dailyFields });

  const res = await fetch(`${dailyRoute}?${params}`, { headers: { Authorization: `Bearer ${getToken()}` } });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const [daily] = await res.json();

  return daily;
};

export const getDailyRange = async (from, to) => {
  const params = new URLSearchParams({ 
    daily_date: `gte.${from}`, 
    user_id: `eq.${getUserId()}`,
    select: dailyFields, 
    order: "daily_date.asc" });
  params.append("daily_date", `lte.${to}`);

  const res = await fetch(`${dailyRoute}?${params}`, { headers: { Authorization: `Bearer ${getToken()}` } });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return await res.json();
};

// в INSERT/PATCH уходят только реальные колонки: черновик из формы содержит id и вложенные groups/hobbies
const dailyDraftPayload = ({ daily_date }) => ({ user_id: getUserId(), daily_date });

const dailyPayload = ({ steps, calories, sleep_time }) => ({ steps, calories, sleep_time: sleep_time * 3600 });

export const addDaily = async (date) => {
  const res = await fetch(dailyRoute, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(dailyDraftPayload(date)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};

export const updateDaily = async (daily) => {
  const res = await fetch(`${dailyRoute}?daily_date=eq.${daily.daily_date}&user_id=eq.${getUserId()}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(dailyPayload(daily)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  return daily;
};

export const validateDaily = (daily) => {
  const errors = {};

  const steps = String(daily.steps ?? "").trim();
  const sleep_time = String(daily.sleep_time ?? "").trim();
  const calories = String(daily.calories ?? "").trim();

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
