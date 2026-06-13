import React, { useState, useEffect } from "react";
import axios from "axios";
import { API_BASE_URL } from "../constants";

const PriceStructure = () => {
  const [ahspBlocks, setAhspBlocks] = useState([]);
  const [hspSections, setHspSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [blocksResponse, sectionsResponse] = await Promise.all([
          axios.get(`${API_BASE_URL}/ahsp-blocks/?page_size=1000`),
          axios.get(`${API_BASE_URL}/hsp-sections/?page_size=1000`),
        ]);

        setAhspBlocks(blocksResponse.data.results || blocksResponse.data);
        setHspSections(sectionsResponse.data.results || sectionsResponse.data);
      } catch (err) {
        console.error("Error loading price structure:", err);
        setError("Gagal memuat struktur harga. Silakan coba lagi nanti.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-slate-600">
        Memuat struktur harga...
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
      <div className="rounded-3xl bg-adminlte-card p-6 shadow-adminlte border-adminlte-card-border">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">
              Struktur Harga AHSP / HSP
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Ringkasan blok AHSP dan seksi HSP yang diimpor dari daftar harga.
            </p>
          </div>
          <div className="rounded-3xl bg-adminlte-success px-4 py-3 text-sm font-semibold text-white">
            {ahspBlocks.length} blok AHSP • {hspSections.length} seksi HSP
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            AHSP Blocks
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Menampilkan blok AHSP beserta jumlah baris di setiap blok.
          </p>
          {ahspBlocks.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-6 text-slate-600">
              Tidak ada blok AHSP.
            </div>
          ) : (
            <div className="space-y-4">
              {ahspBlocks.slice(0, 12).map((block) => (
                <div
                  key={block.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {block.kode}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {block.uraian || "(Tanpa uraian)"}
                      </p>
                    </div>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold uppercase tracking-[.18em] text-blue-700">
                      {block.lines?.length || 0} baris
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm border border-slate-200">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            HSP Sections
          </h2>
          <p className="text-sm text-slate-500 mb-4">
            Menampilkan seksi HSP dan jumlah item pekerjaan untuk setiap seksi.
          </p>
          {hspSections.length === 0 ? (
            <div className="rounded-2xl bg-slate-50 p-6 text-slate-600">
              Tidak ada seksi HSP.
            </div>
          ) : (
            <div className="space-y-4">
              {hspSections.slice(0, 12).map((section) => (
                <div
                  key={section.id}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        {section.kode}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {section.nama || "(Tanpa nama seksi)"}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[.18em] text-amber-800">
                      {section.items?.length || 0} item
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <div className="rounded-3xl bg-slate-50 p-6 shadow-sm border border-slate-200">
        <h3 className="text-base font-semibold text-slate-900 mb-3">Tips</h3>
        <p className="text-sm text-slate-600">
          Jika Anda ingin melihat rincian lebih lanjut, endpoint API sudah
          tersedia di{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">
            /api/ahsp-blocks/
          </code>{" "}
          dan{" "}
          <code className="rounded bg-slate-100 px-1 py-0.5">
            /api/hsp-sections/
          </code>
          .
        </p>
      </div>
    </div>
  );
};

export default PriceStructure;
