import axios from "axios";

// Interceptor untuk menyisipkan Token secara otomatis ke setiap request
axios.interceptors.request.use(
  (config) => {
    let savedUser = localStorage.getItem("user");
    if (!savedUser || savedUser === "undefined") {
      savedUser = sessionStorage.getItem("user");
    }

    if (savedUser) {
      try {
        const { token } = JSON.parse(savedUser);
        if (token) {
          config.headers.Authorization = `Token ${token}`;
        }
      } catch (e) {
        console.error("Error parsing user token:", e);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

// Interceptor untuk menangani error respon secara global
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Jika token expired atau tidak valid, hapus data user dan redirect
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
