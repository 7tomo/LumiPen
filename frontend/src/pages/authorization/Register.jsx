import React, { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import auth from "../../actions/auth";

const Register = () => {
  const dispatch = useDispatch();
  const message = useSelector((state) => state.message.message);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("");
  const [successful, setSuccessful] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [redirectToLogin, setRedirectToLogin] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    setSuccessful(false);
    setLoading(true);

    try {
      await dispatch(auth.register(username, password, role));
      setSuccessful(true);

      // Через 2 секунды перенаправляем на /login
      setTimeout(() => setRedirectToLogin(true), 2000);
    } catch {
      setSuccessful(false);
    } finally {
      setLoading(false);
    }
  };

  if (redirectToLogin) {
    return <Navigate to="/login" />;
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100 bg-light">
      <div className="card shadow-sm" style={{ width: "28rem" }}>
        <div className="card-body">
          <h4 className="text-center mb-4">Регистрация</h4>
          <form onSubmit={handleRegister}>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Логин"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <input
                type="password"
                className="form-control"
                placeholder="Пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <select
                className="form-control"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              >
                <option value="">Выберите роль</option>
                <option value="ROLE_USER">Пользователь</option>
                <option value="ROLE_ADMIN">Администратор</option>
              </select>
            </div>

            <button
              className="btn btn-success w-100"
              type="submit"
              disabled={loading}
            >
              {loading && (
                <span className="spinner-border spinner-border-sm me-2"></span>
              )}
              Зарегистрировать
            </button>

            {message && successful !== undefined && (
              <div
                className={`alert mt-3 ${
                  successful ? "alert-success" : "alert-danger"
                }`}
                role="alert"
              >
                {message}
                {successful && <div>Вы будете перенаправлены на страницу входа...</div>}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
