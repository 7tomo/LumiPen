import {
  REGISTER_SUCCESS,
  REGISTER_FAIL,
  LOGIN_SUCCESS,
  LOGIN_FAIL,
  LOGOUT,
  SET_MESSAGE,
} from "./type";

import AuthService from "../services/auth.service";

const register = (username, password, role) => (dispatch) => {
  return AuthService.register(username, password, role).then(
    (response) => {
      dispatch({ type: REGISTER_SUCCESS });

      dispatch({
        type: SET_MESSAGE,
        payload: typeof response.data === "string" ? response.data : response.data.message,
      });

      return Promise.resolve();
    },
    (error) => {
      const message =
        (error.response &&
          error.response.data &&
          (typeof error.response.data === "string" ? error.response.data : error.response.data.message)) ||
        error.message ||
        error.toString();

      dispatch({ type: REGISTER_FAIL });
      dispatch({ type: SET_MESSAGE, payload: message });

      return Promise.reject();
    }
  );
};

const login = (username, password) => (dispatch) => {
  return AuthService.login(username, password).then(
    (data) => {
      dispatch({ type: LOGIN_SUCCESS, payload: { user: data } });
      return Promise.resolve();
    },
    (error) => {
      const message =
        (error.response &&
          error.response.data &&
          (typeof error.response.data === "string" ? error.response.data : error.response.data.message)) ||
        error.message ||
        error.toString();

      dispatch({ type: LOGIN_FAIL });
      dispatch({ type: SET_MESSAGE, payload: message });

      return Promise.reject();
    }
  );
};

const logout = () => (dispatch) => {
  AuthService.logout();
  dispatch({ type: LOGOUT });
};

export default { register, login, logout };
