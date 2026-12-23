import Card from "../../components/Card/Card.jsx";

import "./styles.css";

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import Button from "../../components/Button/Button.jsx";
import Label from "../../components/Label/Label.jsx";
import Modal from "../../components/Modal/Modal.jsx";
import UserForm from "../../components/UserForm/UserForm.jsx";
import { sendAuth, sendRegister } from "../../utils/api/api.js";
import { checkToken } from "../../utils/api/me.js";

const ErrorCodeText = (error) => {
  switch (error.statusCode) {
    case 401:
      return "Неверный логин или пароль";
    default:
      return error.message;
  }
};

const LoginPage = () => {
  const [loginState, setLoginState] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errors, setErrors] = useState({});
  const [addErrors, setAddErrors] = useState({});
  const [addError, setAddError] = useState("");
  const [newUser, setNewUser] = useState({});
  const [isAddOpen, setIsAddOpen] = useState(false);
  const navigate = useNavigate();
  const from = useLocation().state?.from ?? "/";
  const [valid, setValid] = useState(undefined);

  useEffect(() => {
    checkToken()
      .then((valid) => {
        setValid(true);

        if (valid) {
          navigate("/");
        }
      })
      .catch(() => setValid(true));
  }, [navigate]);

  const onAuth = async () => {
    const required = "Поле не должно быть пустым";
    const errors = {};

    if (!loginState.trim()) {
      errors.login = required;
    }

    if (!password.trim()) {
      errors.password = required;
    }

    setErrors(errors);

    if (Object.keys(errors).length) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { token, id } = await sendAuth(loginState, password);
      localStorage.setItem("token", token);
      localStorage.setItem("user_id", id);
      navigate(from, { replace: true });
    } catch (error) {
      setError(ErrorCodeText(error));
    } finally {
      setLoading(false);
    }
  };

  const onRegister = async () => {
    const required = "Поле не должно быть пустым";
    const errors = {};

    if (!newUser.login.trim()) {
      errors.login = required;
    }

    if (!newUser.password.trim()) {
      errors.password = required;
    }

    if (!newUser.full_name.trim()) {
      errors.password = required;
    }

    if (!newUser.birth_date.trim()) {
      errors.password = required;
    }

    setErrors(addErrors);

    if (Object.keys(addErrors).length) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { token, id } = await sendRegister(newUser);
      localStorage.setItem("token", token);
      localStorage.setItem("user_id", id);
      navigate(from, { replace: true });
    } catch (error) {
      setError(ErrorCodeText(error));
    } finally {
      setLoading(false);
    }
  };

  const openAddDialog = () => {
    setNewUser({});
    setAddErrors({});
    setAddError("");
    setIsAddOpen(true);
  };

  const changeNewUser = (key, value) => {
    setNewUser((prev) => ({ ...prev, [key]: value }));
  };

  const closeAddDialog = () => setIsAddOpen(false);

  if (valid === undefined) {
    return null;
  }

  return (
    <>
      <div className="login-page">
        <Card>
          <div className="caption">Авторизация</div>
          <Label htmlFor="login" text="Логин" errorText={errors.login} />
          <input
            className="login-input"
            id="login"
            value={loginState}
            onChange={(e) => setLoginState(e.target.value)}
          />
          <Label htmlFor="password" text="Пароль" errorText={errors.password} />
          <input
            className="login-input"
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <br />
          <div className="login-actions">
            <Button onClick={onAuth} disabled={loading}>
              Войти
            </Button>
            <Button onClick={openAddDialog} disabled={loading}>
              Зарегистрироваться
            </Button>
          </div>
          {error && <p className="error-message">{error}</p>}
        </Card>
        {isAddOpen && (
          <Modal title="Новый пользователь" onClose={closeAddDialog}>
            <UserForm user={newUser} errors={addErrors} onChange={changeNewUser} />
            {addError && <p className="save-error">{addError}</p>}
            <div className="edit-buttons-section">
              <Button type="secondary" onClick={closeAddDialog}>
                Отмена
              </Button>
              <Button type="success" onClick={onRegister}>
                Сохранить
              </Button>
            </div>
          </Modal>
        )}
      </div>
    </>
  );
};

export default LoginPage;
