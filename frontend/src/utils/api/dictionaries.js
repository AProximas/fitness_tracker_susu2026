import { listUsers, updateUser } from "./users.js";

export const usersApi = {
  list: listUsers,
  update: (id, changes) => updateUser({ id, ...changes }),
  add: () => Promise.reject(new Error("Создание пользователей отключено")),
  remove: () => Promise.reject(new Error("Удаление пользователей отключено")),
};

export const dictionaries = [{ key: "users", title: "Пользователи", api: usersApi }];
