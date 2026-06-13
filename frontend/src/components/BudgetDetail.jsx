import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../constants";

const BudgetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBudgetDetail = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/anggaran/${id}/`);
        setBudget(response.data);
      } catch (err) {
        setError("Gagal memuat detail anggaran.");
      } finally {
        setLoading(false);
      }
    };
    fetchBudgetDetail();
  }, [id]);

  if (loading)
    return (
      <div className="p-8 text-center text-slate-600">
        Memuat detail anggaran...
      </div>
    );

  if (error)
    return (
      <div className="p-8 text-center text-red-700 font-semibold">{error}</div>
    );

  if (!budget)
    return (
      <div className="p-8 text-center text-slate-600">
        Data tidak ditemukan.
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl space-y-6 rounded-3xl bg-adminlte-card p-6 shadow-adminlte border border-slate-200">
      <div className="flex flex-col gap-4 rounded-3xl bg-adminlte-sidebar p-6 text-white shadow-sm md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold">{budget.nama_proyek}</h2>
          <p className="mt-1 text-sm text-slate-200">
            Detail anggaran proyek dan perhitungan biaya.
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="rounded-3xl bg-white px-5 py-3 text-sm font-semibold text-adminlte-sidebar transition hover:bg-slate-100"
        >
          ← Kembali ke Dashboard
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-3xl bg-slate-50 p-6 shadow-sm">
          <div className="text-sm text-slate-500">Kategori</div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {budget.kategori}
          </div>
        </div>
        <div className="rounded-3xl bg-slate-50 p-6 shadow-sm">
          <div className="text-sm text-slate-500">Volume</div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {budget.volume}
          </div>
        </div>
        <div className="rounded-3xl bg-slate-50 p-6 shadow-sm">
          <div className="text-sm text-slate-500">Satuan</div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            {budget.satuan}
          </div>
        </div>
        <div className="rounded-3xl bg-slate-50 p-6 shadow-sm">
          <div className="text-sm text-slate-500">Harga Satuan</div>
          <div className="mt-2 text-lg font-semibold text-slate-900">
            Rp {new Intl.NumberFormat("id-ID").format(budget.harga_satuan)}
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-adminlte-primary p-6 text-white shadow-sm">
        <div className="text-sm uppercase tracking-[.2em] text-slate-200">
          Total Harga
        </div>
        <div className="mt-3 text-3xl font-semibold">
          Rp{" "}
          {new Intl.NumberFormat("id-ID").format(
            budget.volume * budget.harga_satuan,
          )}
        </div>
      </div>
    </div>
  );
};

export default BudgetDetail;
