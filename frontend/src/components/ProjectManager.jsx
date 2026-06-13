import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../constants";

const initialForm = {
  nama_proyek: "",
  lokasi_proyek: "",
  npwp: "",
  customer_name: "",
  customer_address: "",
  pic_project_name: "",
  pic_project_email: "",
  pic_invoice_name: "",
  pic_invoice_email: "",
  nilai_proyek: "",
  status_proyek: "Penawaran",
};

const statusOptions = ["Penawaran", "Sedang Berjalan", "Selesai", "Draft"];

const ProjectManager = ({ user }) => {
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedProject, setSelectedProject] = useState(null);
  const [customerFound, setCustomerFound] = useState(null);
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/projects/`);
      setProjects(response.data);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data proyek.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setSelectedProject(null);
    setCustomerFound(null);
    setError("");
  };

  const handleNpwpChange = async (value) => {
    setForm({
      ...form,
      npwp: value,
    });
    setCustomerFound(null);
  };

  const handleNpwpBlur = async () => {
    const npwp = form.npwp.trim();
    if (!npwp) return;
    setError(""); // Reset error sebelum memulai pengecekan
    try {
      const response = await axios.get(
        `${API_BASE_URL}/customers/check-npwp/`,
        { params: { npwp } },
      );

      if (response.data.exists) {
        const customer = response.data.existing_customer;
        setCustomerFound(customer);
        setForm((prev) => ({
          ...prev,
          customer_name: customer.customer_name,
          customer_address: customer.customer_address,
          pic_project_name: customer.pic_project_name,
          pic_project_email: customer.pic_project_email,
          pic_invoice_name: customer.pic_invoice_name,
          pic_invoice_email: customer.pic_invoice_email,
        }));
      } else {
        setCustomerFound(null);
        setError(
          "Customer tidak ditemukan. Tambah customer di halaman Customer terlebih dahulu.",
        );
        setForm((prev) => ({
          ...prev,
          customer_name: "",
          customer_address: "",
          pic_project_name: "",
          pic_project_email: "",
          pic_invoice_name: "",
          pic_invoice_email: "",
        }));
      }
    } catch (err) {
      console.error(err);
      // Mengambil pesan detail dari backend jika tersedia
      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        (err.response?.status === 404
          ? "Endpoint pemeriksaan NPWP tidak ditemukan (404)."
          : "Gagal memeriksa NPWP customer. Periksa koneksi server atau status login.");

      setError(errorMessage);
    }
  };

  const handleEdit = (project) => {
    setSelectedProject(project);
    setForm({
      nama_proyek: project.nama_proyek,
      lokasi_proyek: project.lokasi_proyek,
      npwp: project.customer.npwp,
      customer_name: project.customer.customer_name,
      customer_address: project.customer.customer_address,
      pic_project_name: project.customer.pic_project_name,
      pic_project_email: project.customer.pic_project_email,
      pic_invoice_name: project.customer.pic_invoice_name,
      pic_invoice_email: project.customer.pic_invoice_email,
      nilai_proyek: project.nilai_proyek,
      status_proyek: project.status_proyek || "Penawaran",
    });
    setCustomerFound(project.customer);
    const formElement = document.getElementById("project-form");
    if (formElement) formElement.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        "Apakah Anda yakin ingin menghapus proyek ini? Tindakan ini tidak dapat dibatalkan.",
      )
    )
      return;
    try {
      await axios.delete(`${API_BASE_URL}/projects/${id}/`);
      toast.success("Proyek berhasil dihapus.");
      fetchProjects();
      if (selectedProject?.id === id) {
        resetForm();
      }
    } catch (err) {
      console.error(err);
      toast.error("Gagal menghapus proyek.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerFound) {
      setError(
        "Customer belum terverifikasi. Gunakan NPWP customer yang sudah terdaftar atau buka halaman Customer.",
      );
      return;
    }

    setSaving(true);
    setError("");
    const payload = {
      ...form,
      nilai_proyek: parseFloat(form.nilai_proyek || 0),
    };

    try {
      if (selectedProject) {
        // Langsung simpan perubahan ke MySQL
        await axios.put(
          `${API_BASE_URL}/projects/${selectedProject.id}/`,
          payload,
        );
        toast.success("Proyek berhasil diperbarui.");
      } else {
        // Langsung simpan proyek baru ke MySQL
        const response = await axios.post(`${API_BASE_URL}/projects/`, payload);
        toast.success(
          "Proyek berhasil disimpan. Lanjut mengisi detail anggaran...",
        );
        // Arahkan ke halaman input anggaran dengan membawa context nama proyek
        navigate(`/budget-input/${response.data.id}`, {
          state: { projectName: response.data.nama_proyek },
        });
      }

      resetForm();
      fetchProjects();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          err.response?.data?.npwp ||
          "Terjadi kesalahan saat menyimpan proyek.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Manajemen Proyek
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Input nama proyek, lokasi, NPWP, nilai, dan status proyek.
            </p>
          </div>
          <div className="rounded-3xl bg-adminlte-sidebar p-4 text-white shadow-sm">
            <p className="text-sm font-semibold">Akses user</p>
            <p className="mt-2 text-sm text-slate-200">
              {user?.role === "admin"
                ? "Admin - kelola proyek lengkap"
                : "Customer - lihat proyek yang terhubung"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Daftar Proyek
            </h2>
            <p className="text-sm text-slate-500">
              Hanya proyek di luar status Draft yang ditampilkan.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {projects.length} proyek
          </span>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-slate-50 p-6 text-center text-slate-600">
            Memuat daftar proyek...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-slate-600 uppercase tracking-wide text-left">
                <tr>
                  <th className="px-4 py-3">Nama Proyek</th>
                  <th className="px-4 py-3">Lokasi</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">NPWP</th>
                  <th className="px-4 py-3">Nilai</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {projects.map((project) => (
                  <tr
                    key={project.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-4 font-semibold text-slate-800">
                      {project.nama_proyek}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {project.lokasi_proyek}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {project.customer.customer_name}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {project.customer.npwp}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      Rp{" "}
                      {new Intl.NumberFormat("id-ID").format(
                        project.nilai_proyek,
                      )}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {project.status_proyek}
                    </td>
                    <td className="px-4 py-4 space-y-2 sm:space-y-0 sm:flex sm:items-center sm:gap-2">
                      <button
                        onClick={() => handleEdit(project)}
                        className="rounded-3xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
                      >
                        Edit
                      </button>
                      {user?.role === "admin" ? (
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="rounded-3xl bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          Hapus
                        </button>
                      ) : (
                        <button
                          disabled
                          className="rounded-3xl bg-slate-300 px-3 py-2 text-xs font-semibold text-slate-600"
                        >
                          Hapus
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div
        className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border"
        id="project-form"
      >
        <div className="mb-6 rounded-3xl bg-adminlte-sidebar p-5 text-white shadow-sm">
          <h2 className="text-lg font-semibold">Form Proyek</h2>
          <p className="mt-2 text-sm text-slate-200">
            Isi NPWP customer terlebih dahulu. Jika NPWP tidak ditemukan,
            lengkapi data customer.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-3xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {customerFound && (
          <div className="mb-4 rounded-3xl bg-sky-50 border border-sky-200 p-4 text-sm text-slate-700">
            <p className="font-semibold">Customer ditemukan</p>
            <p className="mt-2">{customerFound.customer_name}</p>
            <p className="text-slate-600">{customerFound.npwp}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Nama Proyek
              </label>
              <input
                type="text"
                value={form.nama_proyek}
                onChange={(e) =>
                  setForm({ ...form, nama_proyek: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Masukkan nama proyek"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Lokasi Proyek
              </label>
              <input
                type="text"
                value={form.lokasi_proyek}
                onChange={(e) =>
                  setForm({ ...form, lokasi_proyek: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Masukkan lokasi proyek"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                NPWP Customer
              </label>
              <input
                type="text"
                value={form.npwp}
                onChange={(e) => handleNpwpChange(e.target.value)}
                onBlur={handleNpwpBlur}
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Masukkan NPWP customer"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Nama Customer
              </label>
              <input
                type="text"
                value={form.customer_name}
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Nama customer"
                readOnly
                disabled
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">
              Nilai Proyek (Otomatis dari Rincian Anggaran)
            </label>
            <input
              type="text"
              value={new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
              }).format(form.nilai_proyek || 0)}
              className="w-full rounded-3xl border border-slate-300 bg-slate-100 px-4 py-3 text-slate-500 outline-none"
              readOnly
              placeholder="Nilai akan terhitung otomatis"
            />
            <p className="mt-1 text-xs text-slate-500">
              Nilai proyek akan diperbarui secara otomatis setelah rincian
              anggaran (RAP) disimpan di langkah berikutnya.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Status Proyek
              </label>
              <select
                value={form.status_proyek}
                onChange={(e) =>
                  setForm({ ...form, status_proyek: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={handleNpwpBlur}
                className="w-full rounded-3xl bg-adminlte-primary px-4 py-3 text-sm font-semibold text-white transition hover:bg-adminlte-primary-dark"
              >
                Periksa NPWP
              </button>
              <Link
                to="/customers"
                className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Buka Halaman Customer
              </Link>
            </div>
          </div>

          {!customerFound && form.npwp && (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-semibold">Customer belum ditemukan.</p>
              <p className="mt-2">
                Silakan cek atau tambah customer di halaman Customer sebelum
                menyimpan proyek.
              </p>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              disabled={saving}
              className={`rounded-3xl px-6 py-3 text-sm font-semibold text-white transition ${
                saving
                  ? "bg-slate-300 cursor-not-allowed"
                  : "bg-adminlte-primary hover:bg-adminlte-primary-dark"
              }`}
            >
              {selectedProject ? "Perbarui Proyek" : "Tambah Proyek"}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-3xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Reset Form
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectManager;
