import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import DataTable from "../components/Table/DataTable";
import Button from "../components/Button";
import api from "../api/api";

export default function CropsPage() {
  const role = localStorage.getItem("role");

  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCrop, setEditingCrop] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    variety: "",
    farmIds: [],
  });

  useEffect(() => {
    fetchCrops();
    fetchFarms();
  }, [page]);

  const fetchCrops = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/crops?page=${page}&size=5`);
      setCrops(res.data.content || []);
    } catch (error) {
      console.warn("Failed to fetch crops:", error);
      setCrops([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFarms = async () => {
    try {
      const res = await api.get(`/farms?page=0&size=100`);
      setFarms(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch farms:", err);
      setFarms([]);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFarmChange = (e) => {
    const selectedOptions = Array.from(e.target.selectedOptions, (option) =>
      Number(option.value)
    );
    setFormData({ ...formData, farmIds: selectedOptions });
  };

  const openModal = (crop = null) => {
    if (role !== "ADMIN") return;

    setEditingCrop(crop);
    setFormData(
      crop
        ? {
            name: crop.name || "",
            variety: crop.variety || "",
            farmIds: crop.farms ? crop.farms.map((f) => f.id) : [],
          }
        : { name: "", variety: "", farmIds: [] }
    );
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingCrop(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      variety: formData.variety,
      farms: formData.farmIds.map((id) => ({ id })),
    };

    try {
      editingCrop
        ? await api.put(`/crops/${editingCrop.id}`, payload)
        : await api.post("/crops", payload);

      fetchCrops();
      closeModal();
    } catch (err) {
      console.error("Error saving crop:", err);
    }
  };

  const handleDelete = async (crop) => {
    if (role !== "ADMIN") return;
    if (!window.confirm(`Delete crop "${crop.name}"?`)) return;

    try {
      await api.delete(`/crops/${crop.id}`);
      fetchCrops();
    } catch (err) {
      console.error("Error deleting crop:", err);
    }
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Name", accessor: "name" },
    { header: "Variety", accessor: "variety" },
    {
      header: "Farms",
      accessor: "farms",
      render: (row) =>
        row.farms && row.farms.length > 0
          ? row.farms.map((f) => f.name).join(", ")
          : "N/A",
    },
  ];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Crops</h2>

        {role === "ADMIN" && (
          <Button onClick={() => openModal()}>Add Crop</Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={crops}
        loading={loading}
        onEdit={role === "ADMIN" ? openModal : null}
        onDelete={role === "ADMIN" ? handleDelete : null}
      />

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={() => setPage((p) => Math.max(p - 1, 0))} disabled={page === 0}>
          Previous
        </Button>
        <Button onClick={() => setPage((p) => p + 1)}>Next</Button>
      </div>

      {modalOpen && role === "ADMIN" && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingCrop ? "Edit Crop" : "Add Crop"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Crop Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />

              <input
                type="text"
                name="variety"
                placeholder="Variety"
                value={formData.variety}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />

              <select
                multiple
                value={formData.farmIds}
                onChange={handleFarmChange}
                className="w-full border px-3 py-2 rounded h-32"
              >
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2">
                <Button type="button" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingCrop ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
