import React, { useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants";
import { toast } from "react-toastify";

const RAPForm = ({ onDataAdded }) => {
  const [form, setForm] = useState({
    nama_proyek: "",
    kategori: "",
    volume: "",
    satuan: "",
    harga_satuan: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/anggaran/`, form);
      onDataAdded(res.data);
      setForm({
        nama_proyek: "",
        kategori: "",
        volume: "",
        satuan: "",
        harga_satuan: "",
      });
      toast.success("Anggaran tersimpan!");
    } catch (err) {
      if (err.response && err.response.status === 403) {
        toast.error(
          "Akses Ditolak: Anda tidak memiliki izin (Role Admin) untuk menambahkan data.",
        );
      } else {
        toast.error(
          "Gagal menyimpan data: " +
            (err.response?.data?.detail || "Terjadi kesalahan pada server."),
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200 bg-adminlte-card p-6 shadow-adminlte">
      <div className="mb-6 rounded-3xl bg-adminlte-sidebar p-5 text-white shadow-sm">
        <h3 className="text-xl font-semibold">Tambah Anggaran Baru</h3>
        <p className="mt-2 text-sm text-slate-200">
          Masukkan detail proyek dengan cepat.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="nama_proyek"
            className="text-sm font-semibold text-slate-700 mb-2 block"
          >
            Nama Proyek
          </label>
          <input
            id="nama_proyek"
            name="nama_proyek"
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            placeholder="Nama Proyek"
            value={form.nama_proyek}
            onChange={(e) => setForm({ ...form, nama_proyek: e.target.value })}
            required
          />
        </div>
        <div>
          <label
            htmlFor="kategori"
            className="text-sm font-semibold text-slate-700 mb-2 block"
          >
            Kategori
          </label>
          <input
            id="kategori"
            name="kategori"
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            placeholder="Kategori"
            value={form.kategori}
            onChange={(e) => setForm({ ...form, kategori: e.target.value })}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="volume"
              className="text-sm font-semibold text-slate-700 mb-2 block"
            >
              Volume
            </label>
            <input
              id="volume"
              name="volume"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              placeholder="Volume"
              type="number"
              min="0"
              step="any"
              value={form.volume}
              onChange={(e) => setForm({ ...form, volume: e.target.value })}
              required
            />
          </div>
          <div>
            <label
              htmlFor="satuan"
              className="text-sm font-semibold text-slate-700 mb-2 block"
            >
              Satuan
            </label>
            <input
              id="satuan"
              name="satuan"
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              placeholder="Satuan (m2, ls, dll)"
              value={form.satuan}
              onChange={(e) => setForm({ ...form, satuan: e.target.value })}
              required
            />
          </div>
        </div>
        <div>
          <label
            htmlFor="harga_satuan"
            className="text-sm font-semibold text-slate-700 mb-2 block"
          >
            Harga Satuan (Rp)
          </label>
          <input
            id="harga_satuan"
            name="harga_satuan"
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-800 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
            placeholder="Harga Satuan (Rp)"
            type="number"
            min="0"
            value={form.harga_satuan}
            onChange={(e) => setForm({ ...form, harga_satuan: e.target.value })}
            required
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full rounded-3xl px-5 py-3 text-sm font-semibold text-white transition ${
            isSubmitting
              ? "bg-slate-300 cursor-not-allowed"
              : "bg-adminlte-primary hover:bg-adminlte-primary-dark"
          }`}
        >
          {isSubmitting ? "Mengirim..." : "Kirim ke Backend"}
        </button>
      </form>
    </div>
  );
};

export default RAPForm;
