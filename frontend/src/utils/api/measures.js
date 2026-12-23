import { apiAddress, getToken, getUserId, nowDate, nowTime } from "./api.js";

const measuresRoute = apiAddress + "/pulse_measurement";
const measuresFields = "id,user_id,measured_at,pulse";

export const getMeasures = async ({
  page = 1,
  amount = 10,
  sort = { field: "id", direction: "asc" },
  filters = {},
} = {}) => {
  // возраст растёт при убывании даты рождения, поэтому для age направление переворачивается
  //const field = sort.field === "age" ? "measured_at" : sort.field;
  //const direction = sort.field === "age" ? { asc: "desc", desc: "asc" }[sort.direction] : sort.direction;

  const params = new URLSearchParams({
    select: measuresFields,
    order: `${sort.field}.${sort.direction}`,
    limit: amount,
    offset: (page - 1) * amount,
  });

  if (filters.date) {
    const start = `${filters.date}T00:00:00`;
    const end = `${filters.date}T23:59:59.999`;

    params.append("measured_at", `gte.${start}`);
    params.append("measured_at", `lte.${end}`);
  }

  const res = await fetch(`${measuresRoute}?${params}`, {
    headers: { Authorization: `Bearer ${getToken()}`, Prefer: "count=exact" },
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const total = Number(res.headers.get("Content-Range").split("/")[1]);

  return { items: await res.json(), total };
};

export const getMeasure = async (id) => {
  const params = new URLSearchParams({ id: `eq.${id}`, select: measuresFields });

  const res = await fetch(`${measuresRoute}?${params}`, { headers: { Authorization: `Bearer ${getToken()}` } });

  if (!res.ok) {
    throw new Error(await res.text());
  }

  const [measure] = await res.json();

  return measure;
};

export const deleteMeasure = async (id) => {
  const res = await fetch(`${measuresRoute}?id=eq.${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};

// в INSERT/PATCH уходят только реальные колонки: черновик из формы содержит id и вложенные groups/hobbies
const measurePayload = ({ measured_at, pulse }) => ({
  user_id: getUserId(),
  measured_at: `${nowDate()}T${measured_at}`,
  pulse,
});

export const addMeasure = async (measure) => {
  const res = await fetch(measuresRoute, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(measurePayload(measure)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};

export const updateMeasure = async (id, measure) => {
  const res = await fetch(`${measuresRoute}?id=eq.${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(measurePayload(measure)),
  });

  if (!res.ok) {
    throw new Error(await res.text());
  }
};

export const validateMeasureData = (measure) => {
  const errors = {};
  const pulse = (measure.pulse ?? "").trim();
  const isPulseValid = pulse && !Number.isNaN(pulse);

  if (!isPulseValid) {
    errors["pulse"] = ["Пульс должен быть заполнен"];
  }

  if (!measure.measured_at) {
    measure.measured_at = nowTime();
  }

  return errors;
};
