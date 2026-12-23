import "./styles.css";

import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import { removeToken } from "../../utils/api/api.js";
import { getMe } from "../../utils/api/me.js";
import Button from "../Button/Button.jsx";

const Header = ({ title }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [me, setMe] = useState(null);

  useEffect(() => {
    getMe().then(setMe);
  }, []);

  const onExit = () => {
    removeToken();
    navigate("/login");
  };

  return (
    <>
      <div className="header-container">
        <h1>{title}</h1>
        <div className="user-panel">
          <div className="user-info">
            <span className="user-login">{me?.login}</span>
            <span className="user-name">{me?.name}</span>
            <span className="user-role">{me?.roleName || "Пользователь"}</span>
          </div>
          <div className="panel-buttons">
            {pathname !== "/" && (
              <Button onClick={() => navigate("/")} type="secondary">
                На главную
              </Button>
            )}
            {me?.isAdmin && <Button onClick={() => navigate("/admin")}>Администрирование</Button>}
            <Button onClick={onExit} type="secondary">
              Выйти
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default Header;
