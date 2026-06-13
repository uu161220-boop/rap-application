import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../constants";

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password)
      return setError("Username dan password wajib diisi.");
    setError("");

    try {
      const { data } = await axios.post(`${API_BASE_URL}/auth/login/`, {
        username: username.trim(),
        password,
      });

      const userData = {
        username: data.username,
        role: data.role,
        token: data.token,
      };
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem("user", JSON.stringify(userData));

      onLogin(userData);
      navigate("/dashboard");
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        (err.request
          ? "Tidak dapat terhubung ke server. Pastikan backend berjalan."
          : "Terjadi kesalahan saat login.");
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white">
      <div className="relative mx-auto flex min-h-screen max-w-6xl items-center gap-10 px-6 py-12 lg:px-8">
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <div className="absolute left-0 top-1/4 h-72 w-72 rounded-full bg-cyan-500 blur-3xl"></div>
          <div className="absolute right-0 top-1/3 h-72 w-72 rounded-full bg-indigo-500 blur-3xl"></div>
        </div>

        <div className="relative z-10 hidden w-1/2 flex-col rounded-[2rem] border border-white/10 bg-white/5 p-10 backdrop-blur-lg shadow-2xl lg:flex">
          <div className="mb-6 rounded-3xl bg-slate-950/90 p-7 text-white shadow-inner">
            <p className="text-sm uppercase tracking-[0.4em] text-cyan-300">
              RAP Admin
            </p>
            <h1 className="mt-4 text-4xl font-bold leading-tight">
              Kelola Anggaran Proyek dengan Cepat
            </h1>
            <p className="mt-4 max-w-md text-slate-300">
              Akses dashboard cerdas, buat anggaran baru, dan pantau proyek
              secara real-time dengan gaya AdminLTE modern.
            </p>
          </div>

          <div className="space-y-5">
            <div className="rounded-3xl bg-slate-900/80 p-5 shadow-lg">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
                Fitur
              </p>
              <ul className="mt-4 space-y-3 text-slate-200">
                <li>• Ringkasan anggaran dan statistik cepat</li>
                <li>• Form input anggaran dengan validasi</li>
                <li>• Tampilan detail proyek profesional</li>
              </ul>
            </div>
            <div className="rounded-3xl bg-slate-900/80 p-5 shadow-lg">
              <p className="text-sm uppercase tracking-[0.25em] text-slate-400">
                Keuntungan
              </p>
              <ul className="mt-4 space-y-3 text-slate-200">
                <li>• Antarmuka clean dan modern</li>
                <li>• Tema konsisten dengan AdminLTE</li>
                <li>• Akses role admin dan customer terbatas</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full rounded-[2rem] border border-white/10 bg-slate-950/95 p-8 shadow-2xl backdrop-blur-xl lg:w-1/2">
          <div className="flex items-center justify-between rounded-3xl bg-slate-900/95 p-6 shadow-sm">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-cyan-300">
                Sign In
              </p>
              <h2 className="mt-2 text-3xl font-bold">
                Selamat Datang Kembali
              </h2>
            </div>
            <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-cyan-500/15 text-cyan-300 shadow-md">
              <span className="text-2xl">🔐</span>
            </div>
          </div>

          {error && (
            <div className="mt-6 rounded-3xl bg-red-500/10 border border-red-400/20 p-4 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            <div className="space-y-3">
              <label
                htmlFor="username"
                className="text-sm font-semibold text-slate-300"
              >
                Username
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan username Anda"
                className="w-full rounded-3xl border border-slate-800 bg-slate-950/90 px-5 py-4 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </div>

            <div className="space-y-3">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-slate-300"
              >
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full rounded-3xl border border-slate-800 bg-slate-950/90 px-5 py-4 text-white outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
                required
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center rounded-3xl border border-slate-800 bg-slate-900/90 px-4 py-3 text-sm text-slate-300 transition hover:border-cyan-400">
                <input
                  id="rememberMe"
                  name="rememberMe"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="mr-3 h-4 w-4 rounded border-slate-700 bg-slate-900 text-cyan-500 focus:ring-cyan-500"
                />
                Ingat Saya
              </label>
            </div>

            <button
              type="submit"
              disabled={!username.trim() || !password}
              className="w-full rounded-3xl bg-cyan-500 px-6 py-4 text-base font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:bg-slate-700"
            >
              Masuk Sekarang
            </button>
          </form>

          <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 text-sm text-slate-400">
            <p className="font-semibold text-slate-200">Butuh bantuan?</p>
            <p className="mt-3 leading-relaxed">
              Login hanya membutuhkan username dan password. Role akan
              ditentukan otomatis dari backend setelah autentikasi.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
