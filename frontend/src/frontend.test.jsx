/** @vitest-environment jsdom */
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import axios from "axios";
import { toast } from "react-toastify";
import RAPForm from "./components/RAPForm.jsx";

vi.mock("axios", () => {
  const post = vi.fn(() =>
    Promise.resolve({ data: { id: 1, nama_proyek: "Test Proyek" } }),
  );
  return {
    default: {
      post,
    },
  };
});

vi.mock("react-toastify", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe("RAPForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the form and submits data correctly", async () => {
    const onDataAdded = vi.fn();

    render(<RAPForm onDataAdded={onDataAdded} />);

    const namaInput = screen.getByPlaceholderText("Nama Proyek");
    const kategoriInput = screen.getByPlaceholderText("Kategori");
    const volumeInput = screen.getByPlaceholderText("Volume");
    const satuanInput = screen.getByPlaceholderText("Satuan (m2, ls, dll)");
    const hargaInput = screen.getByPlaceholderText("Harga Satuan (Rp)");
    const submitButton = screen.getByRole("button", {
      name: /kirim ke backend/i,
    });

    fireEvent.change(namaInput, { target: { value: "Test Proyek" } });
    fireEvent.change(kategoriInput, { target: { value: "Konstruksi" } });
    fireEvent.change(volumeInput, { target: { value: "100" } });
    fireEvent.change(satuanInput, { target: { value: "m2" } });
    fireEvent.change(hargaInput, { target: { value: "50000" } });

    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        "http://localhost:8080/api/anggaran/",
        {
          nama_proyek: "Test Proyek",
          kategori: "Konstruksi",
          volume: "100",
          satuan: "m2",
          harga_satuan: "50000",
        },
      );
      expect(onDataAdded).toHaveBeenCalledWith({
        id: 1,
        nama_proyek: "Test Proyek",
      });
      expect(toast.success).toHaveBeenCalledWith("Anggaran tersimpan!");
      expect(namaInput.value).toBe("");
      expect(kategoriInput.value).toBe("");
      expect(volumeInput.value).toBe("");
      expect(satuanInput.value).toBe("");
      expect(hargaInput.value).toBe("");
    });
  });

  it("shows an error toast when the API request fails", async () => {
    const onDataAdded = vi.fn();
    axios.post.mockRejectedValueOnce(new Error("Server error"));

    render(<RAPForm onDataAdded={onDataAdded} />);

    fireEvent.change(screen.getByPlaceholderText("Nama Proyek"), {
      target: { value: "Test Proyek" },
    });
    fireEvent.change(screen.getByPlaceholderText("Kategori"), {
      target: { value: "Konstruksi" },
    });
    fireEvent.change(screen.getByPlaceholderText("Volume"), {
      target: { value: "100" },
    });
    fireEvent.change(screen.getByPlaceholderText("Satuan (m2, ls, dll)"), {
      target: { value: "m2" },
    });
    fireEvent.change(screen.getByPlaceholderText("Harga Satuan (Rp)"), {
      target: { value: "50000" },
    });

    fireEvent.click(screen.getByRole("button", { name: /kirim ke backend/i }));

    await waitFor(() => {
      expect(onDataAdded).not.toHaveBeenCalled();
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringContaining("Gagal menyimpan data"),
      );
    });
  });
});
