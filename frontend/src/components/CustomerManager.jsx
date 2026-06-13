import React, { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../constants";

const initialForm = {
  npwp: "",
  customer_name: "",
  customer_address: "",
  pic_project_name: "",
  pic_project_email: "",
  pic_invoice_name: "",
  pic_invoice_email: "",
};

const CustomerManager = ({ user }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [createdCredentials, setCreatedCredentials] = useState(null);
  const [error, setError] = useState("");

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE_URL}/customers/`);
      setCustomers(response.data);
    } catch (err) {
      console.error(err);
      setError("Gagal memuat data customer.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const resetForm = () => {
    setForm(initialForm);
    setSelectedCustomer(null);
    setDuplicateWarning(null);
    setCreatedCredentials(null);
    setError("");
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setForm({
      npwp: customer.npwp,
      customer_name: customer.customer_name,
      customer_address: customer.customer_address,
      pic_project_name: customer.pic_project_name,
      pic_project_email: customer.pic_project_email,
      pic_invoice_name: customer.pic_invoice_name,
      pic_invoice_email: customer.pic_invoice_email,
    });
    setDuplicateWarning(null);
    setCreatedCredentials(null);
    const formElement = document.getElementById("customer-form");
    if (formElement) formElement.scrollIntoView({ behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus customer ini?")) return;
    try {
      await axios.delete(`${API_BASE_URL}/customers/${id}/`);
      toast.success("Customer berhasil dihapus.");
      fetchCustomers();
      if (selectedCustomer?.id === id) {
        resetForm();
      }
    } catch (err) {
      toast.error("Gagal menghapus customer.");
      console.error(err);
    }
  };

  const submitForm = async (force = false) => {
    setSaving(true);
    setError("");
    try {
      if (selectedCustomer) {
        const response = await axios.put(
          `${API_BASE_URL}/customers/${selectedCustomer.id}/`,
          form,
        );
        toast.success("Data customer berhasil diperbarui.");
        setSelectedCustomer(null);
        setForm(initialForm);
        setDuplicateWarning(null);
        fetchCustomers();
        return;
      }

      // Menyimpan data ke MySQL dan memicu pembuatan User di Django Auth
      const url = `${API_BASE_URL}/customers/${force ? "?force=true" : ""}`;
      const { data } = await axios.post(url, { ...form, force });
      setCreatedCredentials(data?.created_credentials || null);
      toast.success("Customer berhasil disimpan.");
      setForm(initialForm);
      setDuplicateWarning(null);
      fetchCustomers();
    } catch (err) {
      if (err.response?.status === 409) {
        setDuplicateWarning(err.response.data);
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError("Terjadi kesalahan saat menyimpan customer.");
      }
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitForm(false);
  };

  const useExistingCustomer = () => {
    const existing = duplicateWarning?.existing_customer;
    if (!existing) return;
    setSelectedCustomer(existing);
    setForm({
      npwp: existing.npwp,
      customer_name: existing.customer_name,
      customer_address: existing.customer_address,
      pic_project_name: existing.pic_project_name,
      pic_project_email: existing.pic_project_email,
      pic_invoice_name: existing.pic_invoice_name,
      pic_invoice_email: existing.pic_invoice_email,
    });
    setDuplicateWarning(null);
    toast.info("Form diisi dengan data customer existing.");
  };

  const saveAsNewCustomer = async () => {
    await submitForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Manajemen Customer
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Simpan data customer, PIC proyek, dan penerima invoice ke MySQL.
            </p>
          </div>
          <div className="rounded-3xl bg-adminlte-sidebar p-4 text-white shadow-sm">
            <p className="text-sm font-semibold">Status akses</p>
            <p className="mt-2 text-sm text-slate-200">
              {user?.role === "admin"
                ? "Admin - bisa tambah/edit/hapus"
                : "Customer - hanya melihat data customer sendiri"}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Daftar Customer
            </h2>
            <p className="text-sm text-slate-500">
              Kelola NPWP, PIC proyek, dan penerima invoice.
            </p>
          </div>
          <span className="rounded-full bg-slate-100 px-3 py-2 text-sm text-slate-700">
            {customers.length} customer
          </span>
        </div>

        {loading ? (
          <div className="rounded-3xl bg-slate-50 p-6 text-center text-slate-600">
            Memuat data customer...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-100 text-slate-600 uppercase tracking-wide text-left">
                <tr>
                  <th className="px-4 py-3">NPWP</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">PIC Proyek</th>
                  <th className="px-4 py-3">Email PIC Proyek</th>
                  <th className="px-4 py-3">PIC Invoice</th>
                  <th className="px-4 py-3">Email Invoice</th>
                  <th className="px-4 py-3">Aksi</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-4 text-slate-800 font-semibold">
                      {customer.npwp}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {customer.customer_name}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {customer.pic_project_name}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {customer.pic_project_email}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {customer.pic_invoice_name}
                    </td>
                    <td className="px-4 py-4 text-slate-700">
                      {customer.pic_invoice_email}
                    </td>
                    <td className="px-4 py-4 space-y-2 sm:space-y-0 sm:flex sm:items-center sm:gap-2">
                      <button
                        disabled={user?.role !== "admin"}
                        onClick={() => handleEdit(customer)}
                        className="rounded-3xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Edit
                      </button>
                      <button
                        disabled={user?.role !== "admin"}
                        onClick={() => handleDelete(customer.id)}
                        className="rounded-3xl bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Hapus
                      </button>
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
        id="customer-form"
      >
        <div className="mb-6 rounded-3xl bg-adminlte-sidebar p-5 text-white shadow-sm">
          <h2 className="text-lg font-semibold">Input Data Customer</h2>
          <p className="mt-2 text-sm text-slate-200">
            Masukkan NPWP, nama customer, alamat, PIC proyek, dan penerima
            invoice.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-3xl bg-red-50 border border-red-200 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {duplicateWarning && (
          <div className="mb-4 rounded-3xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800">
            <p className="font-semibold">NPWP sudah terdaftar.</p>
            <p className="mt-2">{duplicateWarning.detail}</p>
            <div className="mt-4 space-x-2">
              <button
                type="button"
                onClick={useExistingCustomer}
                className="rounded-3xl bg-adminlte-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-adminlte-primary-dark"
              >
                Gunakan data existing
              </button>
              <button
                type="button"
                onClick={saveAsNewCustomer}
                className="rounded-3xl border border-adminlte-primary bg-white px-4 py-2 text-sm font-semibold text-adminlte-primary transition hover:bg-adminlte-primary/10"
              >
                Simpan sebagai data baru
              </button>
            </div>
          </div>
        )}

        {createdCredentials && (
          <div className="mb-4 rounded-3xl bg-emerald-50 border border-emerald-200 p-4 text-sm text-emerald-900">
            <p className="font-semibold text-emerald-900">
              Akun PIC customer telah dibuat.
            </p>
            <div className="mt-3 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="font-semibold">PIC Proyek</p>
                <p className="mt-2 text-sm text-slate-600">
                  Username:{" "}
                  <span className="font-medium">
                    {createdCredentials.project.username}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Password:{" "}
                  <span className="font-medium">
                    {createdCredentials.project.password}
                  </span>
                </p>
              </div>
              <div className="rounded-3xl bg-white p-4 shadow-sm">
                <p className="font-semibold">PIC Invoice</p>
                <p className="mt-2 text-sm text-slate-600">
                  Username:{" "}
                  <span className="font-medium">
                    {createdCredentials.invoice.username}
                  </span>
                </p>
                <p className="text-sm text-slate-600">
                  Password:{" "}
                  <span className="font-medium">
                    {createdCredentials.invoice.password}
                  </span>
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                NPWP
              </label>
              <input
                type="text"
                value={form.npwp}
                onChange={(e) => setForm({ ...form, npwp: e.target.value })}
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Masukkan NPWP"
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
                onChange={(e) =>
                  setForm({ ...form, customer_name: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Nama customer"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-slate-700 block mb-2">
              Alamat Customer
            </label>
            <textarea
              value={form.customer_address}
              onChange={(e) =>
                setForm({ ...form, customer_address: e.target.value })
              }
              className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
              placeholder="Alamat lengkap customer"
              rows={3}
              required
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Nama PIC Proyek
              </label>
              <input
                type="text"
                value={form.pic_project_name}
                onChange={(e) =>
                  setForm({ ...form, pic_project_name: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Nama PIC proyek"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Email PIC Proyek
              </label>
              <input
                type="email"
                value={form.pic_project_email}
                onChange={(e) =>
                  setForm({ ...form, pic_project_email: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Email PIC proyek"
                required
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Nama PIC Penerima Invoice
              </label>
              <input
                type="text"
                value={form.pic_invoice_name}
                onChange={(e) =>
                  setForm({ ...form, pic_invoice_name: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Nama penerima invoice"
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 block mb-2">
                Email Penerima Invoice
              </label>
              <input
                type="email"
                value={form.pic_invoice_email}
                onChange={(e) =>
                  setForm({ ...form, pic_invoice_email: e.target.value })
                }
                className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-700 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-200"
                placeholder="Email penerima invoice"
                required
              />
            </div>
          </div>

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
              {selectedCustomer ? "Perbarui Customer" : "Tambah Customer"}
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

export default CustomerManager;
