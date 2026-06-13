import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../constants";

const BudgetInputTable = () => {
  const { projectId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState(
    location.state?.projectName || "",
  );
  const [loadingProject, setLoadingProject] = useState(
    !location.state?.projectName,
  );

  useEffect(() => {
    if (!projectName && projectId) {
      const fetchProject = async () => {
        try {
          const res = await axios.get(`${API_BASE_URL}/projects/${projectId}/`);
          setProjectName(res.data.nama_proyek);
        } catch (err) {
          console.error(err);
          toast.error("Gagal memuat informasi proyek.");
        } finally {
          setLoadingProject(false);
        }
      };
      fetchProject();
    }
  }, [projectId, projectName]);

  // State untuk baris tabel
  const [rows, setRows] = useState([
    { kategori: "", volume: 0, satuan: "", harga_satuan: 0 },
    { kategori: "", volume: 0, satuan: "", harga_satuan: 0 },
    { kategori: "", volume: 0, satuan: "", harga_satuan: 0 },
  ]);
  const [isSaving, setIsSaving] = useState(false);

  const handleInputChange = (index, field, value) => {
    const updatedRows = [...rows];
    updatedRows[index][field] = value;
    setRows(updatedRows);
  };

  const addRow = () => {
    setRows([
      ...rows,
      { kategori: "", volume: 0, satuan: "", harga_satuan: 0 },
    ]);
  };

  const removeRow = (index) => {
    if (rows.length > 1) {
      setRows(rows.filter((_, i) => i !== index));
    }
  };

  const calculateGrandTotal = () => {
    return rows.reduce(
      (acc, row) =>
        acc +
        (parseFloat(row.volume) || 0) * (parseFloat(row.harga_satuan) || 0),
      0,
    );
  };

  const handleSaveAll = async () => {
    const validRows = rows.filter(
      (r) =>
        r.kategori.trim() !== "" &&
        r.satuan.trim() !== "" &&
        parseFloat(r.volume) > 0 &&
        parseFloat(r.harga_satuan) > 0,
    );

    const invalidRows = rows.length - validRows.length;
    if (invalidRows > 0) {
      toast.warning(
        `${invalidRows} baris diabaikan karena data tidak lengkap. Pastikan kategori, satuan, volume, dan harga satuan terisi.`,
      );
    }

    if (validRows.length === 0) {
      toast.warning("Mohon isi setidaknya satu baris anggaran dengan lengkap.");
      return;
    }

    if (!projectName) {
      toast.error(
        "Nama proyek tidak tersedia. Silakan kembali dan pilih proyek yang valid.",
      );
      return;
    }

    setIsSaving(true);
    try {
      // Mengirimkan data dalam satu request bulk ke backend
      const payload = validRows.map((row) => ({
        nama_proyek: projectName,
        kategori: row.kategori,
        volume: parseFloat(row.volume) || 0,
        satuan: row.satuan,
        harga_satuan: parseFloat(row.harga_satuan) || 0,
      }));

      await axios.post(`${API_BASE_URL}/anggaran/bulk-create/`, payload);

      // Hitung total hanya dari baris yang benar-benar divalidasi dan dikirim
      const totalNilai = payload.reduce(
        (acc, item) => acc + item.volume * item.harga_satuan,
        0,
      );

      // Update kolom nilai_proyek di tabel proyek (MySQL) agar sinkron dengan total anggaran
      await axios.patch(`${API_BASE_URL}/projects/${projectId}/`, {
        nilai_proyek: totalNilai,
      });

      toast.success("Seluruh rincian anggaran berhasil disimpan!");
      navigate("/dashboard");
    } catch (err) {
      console.error("Detail Error Simpan:", err.response?.data);
      const errorMsg =
        err.response?.data?.detail ||
        (err.response?.data && typeof err.response.data === "object"
          ? Object.entries(err.response.data)
              .map(([key, val]) => `${key}: ${val}`)
              .join(", ")
          : null) ||
        (err.response?.data ? JSON.stringify(err.response.data) : null) ||
        "Terjadi kesalahan saat menyimpan data anggaran.";
      toast.error(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  if (loadingProject) {
    return (
      <div className="flex items-center justify-center p-20">
        <div className="text-slate-600 font-semibold italic">
          Menyiapkan data proyek...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              Rincian Anggaran (RAP)
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Input rincian biaya untuk proyek:{" "}
              <span className="font-semibold text-blue-600">{projectName}</span>
            </p>
          </div>
          <button
            onClick={() => navigate(-1)}
            className="rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 shadow-adminlte border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse">
            <thead className="bg-slate-50 text-slate-600 text-sm font-semibold">
              <tr>
                <th className="border-b px-4 py-3 text-left w-12">No</th>
                <th className="border-b px-4 py-3 text-left">
                  Kategori / Item Pekerjaan
                </th>
                <th className="border-b px-4 py-3 text-left w-24">Volume</th>
                <th className="border-b px-4 py-3 text-left w-24">Satuan</th>
                <th className="border-b px-4 py-3 text-left w-48">
                  Harga Satuan (Rp)
                </th>
                <th className="border-b px-4 py-3 text-left w-48">
                  Total (Rp)
                </th>
                <th className="border-b px-4 py-3 text-center w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-2 text-slate-400 text-sm">
                    {index + 1}
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-xl border-transparent focus:border-blue-500 focus:bg-white bg-slate-50 outline-none text-sm"
                      placeholder="Contoh: Pekerjaan Tanah"
                      value={row.kategori}
                      onChange={(e) =>
                        handleInputChange(index, "kategori", e.target.value)
                      }
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      className="w-full px-3 py-2 rounded-xl border-transparent focus:border-blue-500 focus:bg-white bg-slate-50 outline-none text-sm text-right"
                      value={row.volume}
                      onChange={(e) =>
                        handleInputChange(index, "volume", e.target.value)
                      }
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-xl border-transparent focus:border-blue-500 focus:bg-white bg-slate-50 outline-none text-sm"
                      placeholder="m2"
                      value={row.satuan}
                      onChange={(e) =>
                        handleInputChange(index, "satuan", e.target.value)
                      }
                    />
                  </td>
                  <td className="px-2 py-2">
                    <input
                      type="number"
                      className="w-full px-3 py-2 rounded-xl border-transparent focus:border-blue-500 focus:bg-white bg-slate-50 outline-none text-sm text-right"
                      value={row.harga_satuan}
                      onChange={(e) =>
                        handleInputChange(index, "harga_satuan", e.target.value)
                      }
                    />
                  </td>
                  <td className="px-4 py-2 text-sm font-semibold text-slate-700 text-right">
                    {new Intl.NumberFormat("id-ID").format(
                      row.volume * row.harga_satuan,
                    )}
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button
                      onClick={() => removeRow(index)}
                      className="text-red-400 hover:text-red-600 p-1"
                      title="Hapus baris"
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50">
              <tr>
                <td
                  colSpan="5"
                  className="px-4 py-4 text-right font-bold text-slate-700 uppercase tracking-wider"
                >
                  Total Keseluruhan:
                </td>
                <td className="px-4 py-4 text-right font-bold text-blue-600 text-lg">
                  Rp{" "}
                  {new Intl.NumberFormat("id-ID").format(calculateGrandTotal())}
                </td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={addRow}
            className="w-full sm:w-auto rounded-3xl border-2 border-dashed border-slate-300 px-6 py-2 text-sm font-semibold text-slate-500 hover:border-blue-400 hover:text-blue-500 transition-all"
          >
            + Tambah Baris Baru
          </button>
          <button
            onClick={handleSaveAll}
            disabled={isSaving}
            className="w-full sm:w-auto rounded-3xl bg-adminlte-success px-10 py-3 text-sm font-bold text-white shadow-lg hover:bg-adminlte-success-dark transition-all disabled:opacity-50"
          >
            {isSaving ? "Menyimpan..." : "Simpan Anggaran Sekarang"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BudgetInputTable;
