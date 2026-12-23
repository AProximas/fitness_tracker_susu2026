import { apiAddress, getToken } from "./api.js";

const headers = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` });

export const listUsers = async () => {
  const res = await fetch(`${apiAddress}/rpc/list_users`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({}),
  });

  if (!res.ok) {
    throw new Error((await res.json()).message);
  }

  return await res.json();
};

export const updateUser = async ({ id, full_name, birth_date, role }) => {
  const res = await fetch(`${apiAddress}/rpc/update_user`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      p_id: id,
      p_full_name: full_name ?? null,
      p_birth_date: birth_date ?? null,
      p_role: role ?? null,
    }),
  });

  if (!res.ok) {
    throw new Error((await res.json()).message);
  }

  return await res.json();
};
