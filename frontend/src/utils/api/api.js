export const apiAddress = "http://127.0.0.1:3000";
const apiLoginRoute = apiAddress + "/rpc/login";
const apiRegisterRoute = apiAddress + "/rpc/register";
const tokenLocalStorageKey = "token";

export const nowDate = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const nowTime = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const sendAuth = async (username, password) => {
  const response = await fetch(apiLoginRoute, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw { statusCode: response.status, message: data.message };
  }

  return await response.json();
};

export const sendRegister = async ({ login: username, password, full_name, birth_date }) => {
  const response = await fetch(apiRegisterRoute, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Content-Profile": "public" },
    body: JSON.stringify({ username, password, full_name, birth_date }),
  });

  if (!response.ok) {
    const data = await response.json();
    throw { statusCode: response.status, message: data.message };
  }

  return await response.json();
};

export const getToken = () => {
  return localStorage.getItem(tokenLocalStorageKey);
};

export const getUserId = () => {
  return localStorage.getItem("user_id");
};

export const removeToken = () => {
  localStorage.removeItem(tokenLocalStorageKey);
};
