import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants";

const DataPage = () => {
  const [activeTab, setActiveTab] = useState("ahsp");
  const [ahspBlocks, setAhspBlocks] = useState([]);
  const [hspSections, setHspSections] = useState([]);
  const [hargaBahan, setHargaBahan] = useState([]);
  const [hargaUpah, setHargaUpah] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingPrice, setEditingPrice] = useState(null);
  const [priceInput, setPriceInput] = useState("");
  const [editError, setEditError] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [tableSettings, setTableSettings] = useState({
    ahsp: {
      search: "",
      sortField: "kode",
      sortDir: "asc",
      pageSize: 10,
      currentPage: 1,
    },
    hsp: {
      search: "",
      sortField: "kode",
      sortDir: "asc",
      pageSize: 10,
      currentPage: 1,
    },
    bahan: {
      search: "",
      sortField: "nama_bahan",
      sortDir: "asc",
      pageSize: 10,
      currentPage: 1,
    },
    upah: {
      search: "",
      sortField: "tenaga_kerja",
      sortDir: "asc",
      pageSize: 10,
      currentPage: 1,
    },
  });

  const updateTableSetting = (tab, key, value) => {
    setTableSettings((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        [key]: value,
        ...(key === "search" || key === "pageSize" ? { currentPage: 1 } : {}),
      },
    }));
  };

  const setTableSort = (tab, field, direction) => {
    setTableSettings((prev) => ({
      ...prev,
      [tab]: {
        ...prev[tab],
        sortField: field,
        sortDir: direction,
        currentPage: 1,
      },
    }));
  };

  const openPriceEditor = (tab, item) => {
    setEditError(null);
    setEditingPrice({ tab, item });
    setPriceInput(
      item.harga_satuan != null ? item.harga_satuan.toString() : "",
    );
  };

  const closePriceEditor = () => {
    setEditingPrice(null);
    setPriceInput("");
    setEditError(null);
  };

  const savePriceUpdate = async () => {
    if (!editingPrice) return;
    const { tab, item } = editingPrice;
    const price = parseFloat(priceInput.toString().replace(/,/g, ""));
    if (Number.isNaN(price)) {
      setEditError("Masukkan harga yang valid.");
      return;
    }

    const endpoint = tab === "bahan" ? "harga-bahan" : "harga-upah";
    setEditLoading(true);
    setEditError(null);

    try {
      const response = await axios.patch(
        `${API_BASE_URL}/${endpoint}/${item.id}/`,
        {
          harga_satuan: price,
        },
      );
      const updatedItem = response.data;

      if (tab === "bahan") {
        setHargaBahan((prev) =>
          prev.map((row) => (row.id === updatedItem.id ? updatedItem : row)),
        );
      } else {
        setHargaUpah((prev) =>
          prev.map((row) => (row.id === updatedItem.id ? updatedItem : row)),
        );
      }
      closePriceEditor();
    } catch (err) {
      console.error("Error updating price:", err);
      setEditError("Gagal memperbarui harga. Coba lagi.");
    } finally {
      setEditLoading(false);
    }
  };

  const renderSortHeader = (tab, label, field) => {
    const { sortField, sortDir } = tableSettings[tab];
    const isActive = sortField === field;

    return (
      <div className="flex items-center justify-between gap-3">
        <span>{label}</span>
        <div className="inline-flex rounded-full bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setTableSort(tab, field, "asc")}
            title={`Urutkan ${label} naik`}
            className={`rounded-full px-2 py-1 text-[10px] font-semibold transition ${
              isActive && sortDir === "asc"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            ▲
          </button>
          <button
            type="button"
            onClick={() => setTableSort(tab, field, "desc")}
            title={`Urutkan ${label} turun`}
            className={`rounded-full px-2 py-1 text-[10px] font-semibold transition ${
              isActive && sortDir === "desc"
                ? "bg-slate-900 text-white"
                : "text-slate-600 hover:bg-slate-200"
            }`}
          >
            ▼
          </button>
        </div>
      </div>
    );
  };

  const compareValues = (a, b, ascending = true) => {
    if (a == null) return ascending ? 1 : -1;
    if (b == null) return ascending ? -1 : 1;
    if (typeof a === "string") {
      return ascending ? a.localeCompare(b) : b.localeCompare(a);
    }
    return ascending ? a - b : b - a;
  };

  const filterAndSort = (items, tab) => {
    const settings = tableSettings[tab];
    const search = settings.search.trim().toLowerCase();

    const filtered = items.filter((item) => {
      if (!search) return true;
      if (tab === "ahsp") {
        return [item.kode, item.uraian]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search));
      }
      if (tab === "hsp") {
        return [item.kode, item.nama]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search));
      }
      if (tab === "bahan") {
        return [item.nomor, item.nama_bahan, item.satuan]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search));
      }
      if (tab === "upah") {
        return [item.nomor, item.tenaga_kerja, item.satuan]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(search));
      }
      return true;
    });

    return filtered.sort((a, b) => {
      const ascending = tableSettings[tab].sortDir === "asc";
      const field = tableSettings[tab].sortField;

      if (tab === "hsp" && field === "hargaTerakhir") {
        const aValue = a.items?.length
          ? a.items[a.items.length - 1].harga
          : null;
        const bValue = b.items?.length
          ? b.items[b.items.length - 1].harga
          : null;
        return compareValues(aValue, bValue, ascending);
      }
      if (tab === "hsp" && field === "hargaContoh") {
        const aValue = a.items?.length ? a.items[0].harga : null;
        const bValue = b.items?.length ? b.items[0].harga : null;
        return compareValues(aValue, bValue, ascending);
      }
      return compareValues(a[field], b[field], ascending);
    });
  };

  const getPageItems = (items, tab) => {
    const settings = tableSettings[tab];
    const pageItems = filterAndSort(items, tab);
    const startIndex = (settings.currentPage - 1) * settings.pageSize;
    return pageItems.slice(startIndex, startIndex + settings.pageSize);
  };

  const getPageCount = (items, tab) => {
    const settings = tableSettings[tab];
    const filtered = filterAndSort(items, tab);
    return Math.max(1, Math.ceil(filtered.length / settings.pageSize));
  };

  const renderControls = (tab) => {
    const settings = tableSettings[tab];
    return (
      <div className="mb-5 grid gap-4 md:grid-cols-[1fr] items-center">
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Cari
          </label>
          <input
            type="text"
            value={settings.search}
            onChange={(e) => updateTableSetting(tab, "search", e.target.value)}
            placeholder="Cari kode atau nama..."
            className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>
    );
  };

  const renderPagination = (items, tab) => {
    const settings = tableSettings[tab];
    const pageCount = getPageCount(items, tab);
    const currentPage = settings.currentPage;
    const pageNumbers = [];

    if (pageCount <= 7) {
      for (let i = 1; i <= pageCount; i += 1) {
        pageNumbers.push(i);
      }
    } else {
      pageNumbers.push(1);
      if (currentPage > 4) {
        pageNumbers.push("start-ellipsis");
      }
      const startPage = Math.max(2, currentPage - 1);
      const endPage = Math.min(pageCount - 1, currentPage + 1);
      for (let i = startPage; i <= endPage; i += 1) {
        pageNumbers.push(i);
      }
      if (currentPage < pageCount - 3) {
        pageNumbers.push("end-ellipsis");
      }
      pageNumbers.push(pageCount);
    }

    return (
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => updateTableSetting(tab, "currentPage", 1)}
              disabled={currentPage === 1}
              className="rounded-3xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &lt;&lt;
            </button>
            <button
              type="button"
              onClick={() =>
                updateTableSetting(
                  tab,
                  "currentPage",
                  Math.max(currentPage - 1, 1),
                )
              }
              disabled={currentPage === 1}
              className="rounded-3xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &lt;
            </button>
            {pageNumbers.map((page, index) =>
              page === "start-ellipsis" || page === "end-ellipsis" ? (
                <span
                  key={`${page}-${index}`}
                  className="px-3 py-2 text-sm text-slate-500"
                >
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  title={`Halaman ${page}`}
                  onClick={() => updateTableSetting(tab, "currentPage", page)}
                  className={`rounded-3xl border px-3 py-2 text-sm font-semibold transition ${
                    currentPage === page
                      ? "border-slate-900 bg-slate-900 text-white shadow-lg"
                      : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {page}
                </button>
              ),
            )}
            <button
              type="button"
              onClick={() =>
                updateTableSetting(
                  tab,
                  "currentPage",
                  Math.min(currentPage + 1, pageCount),
                )
              }
              disabled={currentPage === pageCount}
              className="rounded-3xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &gt;
            </button>
            <button
              type="button"
              onClick={() => updateTableSetting(tab, "currentPage", pageCount)}
              disabled={currentPage === pageCount}
              className="rounded-3xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              &gt;&gt;
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">Per halaman</span>
            <select
              value={settings.pageSize}
              onChange={(e) =>
                updateTableSetting(tab, "pageSize", Number(e.target.value))
              }
              className="rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 outline-none"
            >
              <option value={10}>10</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>
        </div>
        <div className="text-sm text-slate-600">
          Menampilkan{" "}
          {items.length === 0
            ? 0
            : Math.min(
                settings.pageSize,
                filterAndSort(items, tab).length,
              )}{" "}
          dari {filterAndSort(items, tab).length} hasil
        </div>
      </div>
    );
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ahspResp, hspResp, bahanResp, upahResp] = await Promise.all([
          axios.get(`${API_BASE_URL}/ahsp-blocks/?page_size=1000`),
          axios.get(`${API_BASE_URL}/hsp-sections/?page_size=1000`),
          axios.get(`${API_BASE_URL}/harga-bahan/?page_size=1000`),
          axios.get(`${API_BASE_URL}/harga-upah/?page_size=1000`),
        ]);

        const normalise = (res) => res.data?.results || res.data || [];
        setAhspBlocks(normalise(ahspResp));
        setHspSections(normalise(hspResp));
        setHargaBahan(normalise(bahanResp));
        setHargaUpah(normalise(upahResp));
      } catch (err) {
        console.error("Error fetching Data page:", err);
        setError(
          "Gagal memuat data. Pastikan backend API berjalan dan coba lagi.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const renderTabContent = () => {
    if (activeTab === "ahsp") {
      const filteredAhsp = filterAndSort(ahspBlocks, "ahsp");
      const pagedAhsp = getPageItems(ahspBlocks, "ahsp");
      return (
        <div className="space-y-4">
          {renderControls("ahsp", [
            { value: "kode", label: "Kode" },
            { value: "uraian", label: "Uraian" },
            { value: "harga_satuan_pekerjaan", label: "Harga Satuan" },
          ])}
          {filteredAhsp.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 text-slate-600">
              Belum ada data AHSP.
            </div>
          ) : (
            <>
              {renderPagination(ahspBlocks, "ahsp")}
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
                <table className="min-w-full border-collapse divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-100 text-slate-500 uppercase tracking-wide text-left">
                    <tr>
                      <th className="border border-slate-200 px-4 py-3">
                        {renderSortHeader("ahsp", "Kode", "kode")}
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        {renderSortHeader("ahsp", "Uraian", "uraian")}
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        Harga Satuan
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        Total D
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {pagedAhsp.map((block) => (
                      <tr key={block.id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {block.kode || "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {block.uraian || "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {block.harga_satuan_pekerjaan != null
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(block.harga_satuan_pekerjaan)}`
                            : "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {block.total_d != null
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(block.total_d)}`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {renderPagination(ahspBlocks, "ahsp")}
        </div>
      );
    }

    if (activeTab === "hsp") {
      const filteredHsp = filterAndSort(hspSections, "hsp");
      const pagedHsp = getPageItems(hspSections, "hsp");
      return (
        <div className="space-y-4">
          {renderControls("hsp", [
            { value: "kode", label: "Kode" },
            { value: "nama", label: "Nama Seksi" },
            { value: "hargaTerakhir", label: "Harga Terakhir" },
          ])}
          {filteredHsp.length === 0 ? (
            <div className="rounded-3xl bg-white p-6 text-slate-600">
              Belum ada data HSP.
            </div>
          ) : (
            <>
              {renderPagination(hspSections, "hsp")}
              <div className="overflow-hidden rounded-3xl border border-slate-200 shadow-sm">
                <table className="min-w-full border-collapse divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-100 text-slate-500 uppercase tracking-wide text-left">
                    <tr>
                      <th className="border border-slate-200 px-4 py-3">
                        {renderSortHeader("hsp", "Kode", "kode")}
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        {renderSortHeader("hsp", "Nama Seksi", "nama")}
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        Harga Contoh
                      </th>
                      <th className="border border-slate-200 px-4 py-3">
                        Harga Terakhir
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {pagedHsp.map((section) => (
                      <tr key={section.id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {section.kode || "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {section.nama || "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {section.items?.length > 0
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(section.items[0].harga || 0)}`
                            : "-"}
                        </td>
                        <td className="border border-slate-200 px-4 py-3 text-slate-700">
                          {section.items?.length > 0
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(section.items[section.items.length - 1].harga || 0)}`
                            : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {renderPagination(hspSections, "hsp")}
        </div>
      );
    }

    if (activeTab === "bahan") {
      const filteredBahan = filterAndSort(hargaBahan, "bahan");
      const pagedBahan = getPageItems(hargaBahan, "bahan");
      return (
        <div className="space-y-4">
          {renderControls("bahan", [
            { value: "nama_bahan", label: "Nama Bahan" },
            { value: "nomor", label: "Nomor" },
            { value: "satuan", label: "Satuan" },
          ])}
          <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Hanya nomor, nama, satuan, dan harga ditampilkan. Harga lama pada
            proyek yang sedang berjalan tidak berubah.
          </div>
          {editingPrice?.tab === "bahan" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Ubah harga bahan: {editingPrice.item.nama_bahan || "-"}
                  </div>
                  <div className="text-xs text-slate-500">
                    Nomor: {editingPrice.item.nomor || "-"}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="number"
                    step="0.01"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="Harga Satuan"
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                  />
                  <button
                    type="button"
                    onClick={savePriceUpdate}
                    disabled={editLoading}
                    className="rounded-3xl bg-adminlte-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={closePriceEditor}
                    disabled={editLoading}
                    className="rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Batal
                  </button>
                </div>
              </div>
              {editError && (
                <div className="mt-3 text-sm text-red-600">{editError}</div>
              )}
            </div>
          )}
          {filteredBahan.length === 0 ? (
            <div className="rounded-3xl bg-slate-50 p-6 text-slate-600">
              Belum ada data harga bahan.
            </div>
          ) : (
            <>
              {renderPagination(hargaBahan, "bahan")}
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-100 text-slate-500 uppercase tracking-wide text-left">
                    <tr>
                      <th className="px-4 py-3">
                        {renderSortHeader("bahan", "Nomor", "nomor")}
                      </th>
                      <th className="px-4 py-3">
                        {renderSortHeader("bahan", "Nama Bahan", "nama_bahan")}
                      </th>
                      <th className="px-4 py-3">Satuan</th>
                      <th className="px-4 py-3">Harga Satuan</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {pagedBahan.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 text-slate-600">
                          {item.nomor || "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-800">
                          {item.nama_bahan}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.satuan || "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.harga_satuan != null
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(item.harga_satuan)}`
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <button
                            type="button"
                            onClick={() => openPriceEditor("bahan", item)}
                            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {renderPagination(hargaBahan, "bahan")}
        </div>
      );
    }

    if (activeTab === "upah") {
      const filteredUpah = filterAndSort(hargaUpah, "upah");
      const pagedUpah = getPageItems(hargaUpah, "upah");
      return (
        <div className="space-y-4">
          {renderControls("upah", [
            { value: "tenaga_kerja", label: "Tenaga Kerja" },
            { value: "nomor", label: "Nomor" },
            { value: "satuan", label: "Satuan" },
          ])}
          <div className="rounded-3xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Hanya nomor, nama, satuan, dan harga ditampilkan. Harga lama pada
            proyek yang sedang berjalan tidak berubah.
          </div>
          {editingPrice?.tab === "upah" && (
            <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    Ubah harga upah: {editingPrice.item.tenaga_kerja || "-"}
                  </div>
                  <div className="text-xs text-slate-500">
                    Nomor: {editingPrice.item.nomor || "-"}
                  </div>
                </div>
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="number"
                    step="0.01"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    placeholder="Harga Satuan"
                    className="w-full rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                  />
                  <button
                    type="button"
                    onClick={savePriceUpdate}
                    disabled={editLoading}
                    className="rounded-3xl bg-adminlte-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={closePriceEditor}
                    disabled={editLoading}
                    className="rounded-3xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Batal
                  </button>
                </div>
              </div>
              {editError && (
                <div className="mt-3 text-sm text-red-600">{editError}</div>
              )}
            </div>
          )}
          {filteredUpah.length === 0 ? (
            <div className="rounded-3xl bg-slate-50 p-6 text-slate-600">
              Belum ada data harga upah.
            </div>
          ) : (
            <>
              {renderPagination(hargaUpah, "upah")}
              <div className="overflow-hidden rounded-3xl border border-slate-200">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead className="bg-slate-100 text-slate-500 uppercase tracking-wide text-left">
                    <tr>
                      <th className="px-4 py-3">
                        {renderSortHeader("upah", "Nomor", "nomor")}
                      </th>
                      <th className="px-4 py-3">
                        {renderSortHeader(
                          "upah",
                          "Tenaga Kerja",
                          "tenaga_kerja",
                        )}
                      </th>
                      <th className="px-4 py-3">Satuan</th>
                      <th className="px-4 py-3">Harga Satuan</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {pagedUpah.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-3 text-slate-600">
                          {item.nomor || "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-800">
                          {item.tenaga_kerja}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {item.satuan || "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.harga_satuan != null
                            ? `Rp ${new Intl.NumberFormat("id-ID").format(item.harga_satuan)}`
                            : "-"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          <button
                            type="button"
                            onClick={() => openPriceEditor("upah", item)}
                            className="rounded-full border border-slate-300 bg-white px-3 py-1 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
          {renderPagination(hargaUpah, "upah")}
        </div>
      );
    }

    return null;
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-600">
        Memuat halaman Data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-700 font-semibold">{error}</div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-30 rounded-3xl bg-white/95 backdrop-blur-sm p-4 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Data</h1>
            <p className="text-sm text-slate-500 mt-1">
              Kelola data AHSP, HSP, Harga Bahan, dan Harga Upah.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("ahsp")}
              className={`rounded-3xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "ahsp"
                  ? "bg-adminlte-primary text-white"
                  : "bg-white text-slate-700 shadow-sm border border-slate-200"
              }`}
            >
              AHSP
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("hsp")}
              className={`rounded-3xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "hsp"
                  ? "bg-adminlte-primary text-white"
                  : "bg-white text-slate-700 shadow-sm border border-slate-200"
              }`}
            >
              HSP
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("bahan")}
              className={`rounded-3xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "bahan"
                  ? "bg-adminlte-primary text-white"
                  : "bg-white text-slate-700 shadow-sm border border-slate-200"
              }`}
            >
              Harga Bahan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("upah")}
              className={`rounded-3xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === "upah"
                  ? "bg-adminlte-primary text-white"
                  : "bg-white text-slate-700 shadow-sm border border-slate-200"
              }`}
            >
              Harga Upah
            </button>
          </div>
        </div>
      </div>

      {renderTabContent()}
    </div>
  );
};

export default DataPage;
