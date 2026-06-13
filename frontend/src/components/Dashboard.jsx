import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../constants";

const Dashboard = ({ user }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const fetchProjects = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/projects/`);
      setProjects(response.data);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setError(
          "Akses Terbatas: Anda tidak memiliki izin untuk melihat daftar proyek.",
        );
      } else {
        setError("Gagal memuat data proyek.");
      }
      console.error("Error fetching projects:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [user?.token]);

  const filteredProjects = projects.filter(
    (project) =>
      project.nama_proyek.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.lokasi_proyek.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentProjects = filteredProjects.slice(
    indexOfFirstItem,
    indexOfLastItem,
  );
  const totalPages = Math.max(
    1,
    Math.ceil(filteredProjects.length / itemsPerPage),
  );

  const totalProjectValue = projects.reduce(
    (acc, curr) => acc + (parseFloat(curr.nilai_proyek) || 0),
    0,
  );
  const totalItems = projects.length;
  const uniqueCustomers = new Set(projects.map((p) => p.customer?.id)).size;

  if (loading) {
    return (
      <div className="text-center py-20 text-slate-600">
        Memuat data proyek...
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20 text-red-700 font-semibold">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Dashboard Proyek
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ringkasan aktivitas dan data proyek saat ini.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/projects"
              className="inline-flex items-center rounded-3xl bg-adminlte-success px-4 py-2 text-sm font-semibold text-white transition hover:bg-adminlte-success-dark"
            >
              Kelola Proyek
            </Link>
            <div className="adminlte-small-box bg-adminlte-primary">
              <div className="adminlte-small-box-inner">
                <h3>{totalItems}</h3>
                <p>Total Proyek</p>
              </div>
            </div>
            <div className="adminlte-small-box bg-adminlte-success">
              <div className="adminlte-small-box-inner">
                <h3>{uniqueCustomers}</h3>
                <p>Customer</p>
              </div>
            </div>
            <div className="adminlte-small-box bg-adminlte-warning">
              <div className="adminlte-small-box-inner">
                <h3>
                  Rp {new Intl.NumberFormat("id-ID").format(totalProjectValue)}
                </h3>
                <p>Total Nilai</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="rounded-3xl bg-white p-5 shadow-sm border border-slate-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Daftar Proyek Terbaru
              </h2>
              <p className="text-sm text-slate-500">
                Menampilkan daftar proyek yang sedang berjalan dan penawaran.
              </p>
            </div>
            <input
              type="text"
              placeholder="Cari nama proyek atau lokasi..."
              className="w-full max-w-sm rounded-xl border border-slate-300 bg-slate-50 px-4 py-2 text-slate-700 focus:border-blue-600 focus:ring-2 focus:ring-blue-200 outline-none"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-8 text-center text-slate-600">
              Tidak ada proyek yang ditemukan.
            </div>
          ) : (
            <div className="overflow-hidden rounded-3xl border border-slate-200">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead className="bg-slate-100 text-slate-600 uppercase tracking-wide text-left">
                  <tr>
                    <th className="px-6 py-4">Nama Proyek</th>
                    <th className="px-6 py-4">Lokasi</th>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Nilai Proyek</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {currentProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="px-6 py-4 font-semibold text-slate-800">
                        {project.nama_proyek}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {project.lokasi_proyek}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {project.customer?.customer_name}
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        Rp{" "}
                        {new Intl.NumberFormat("id-ID").format(
                          project.nilai_proyek,
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            project.status_proyek === "Selesai"
                              ? "bg-green-100 text-green-700"
                              : project.status_proyek === "Sedang Berjalan"
                                ? "bg-blue-100 text-blue-700"
                                : "bg-amber-100 text-amber-700"
                          }`}
                        >
                          {project.status_proyek}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between rounded-b-3xl bg-slate-50 p-4 text-slate-700">
              <span>
                Halaman {currentPage} dari {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Sebelumnya
                </button>
                <button
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Selanjutnya
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
