import axios from "axios";

// Создаём экземпляр axios с базовыми настройками
const http = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Перехватчик запросов — добавляет токен перед каждым запросом
http.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.token) {
      config.headers.Authorization = "Bearer " + user.token;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default http;
