import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import DataTable from "../components/Table/DataTable";
import Button from "../components/Button";
import api from "../api/api";

export default function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [owners, setOwners] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [crops, setCrops] = useState([]);
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    areaInHectares: "",
    ownerId: "",
    profileId: "",
    cropIds: [],
  });

  const role = localStorage.getItem("role"); // <-- Get role from login

  useEffect(() => {
    fetchFarms();
    fetchOwners();
    fetchProfiles();
    fetchCrops();
  }, [page]);

  const fetchFarms = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/farms?page=${page}&size=5`);
      setFarms(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch farms:", err);
      setFarms([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOwners = async () => {
    try {
      const res = await api.get("/users?page=0&size=100");
      setOwners(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch owners:", err);
      setOwners([]);
    }
  };

  const fetchProfiles = async () => {
    try {
      const res = await api.get("/farmProfiles?page=0&size=100");
      setProfiles(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch profiles:", err);
      setProfiles([]);
    }
  };

  const fetchCrops = async () => {
    try {
      const res = await api.get("/crops?page=0&size=100");
      setCrops(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch crops:", err);
      setCrops([]);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, selectedOptions } = e.target;
    if (type === "select-multiple") {
      const values = Array.from(selectedOptions, (option) => Number(option.value));
      setFormData({ ...formData, [name]: values });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const openModal = (farm = null) => {
    if (role !== "ADMIN" && role !== "FARMER") return; // <-- Only Admin or Farmer can open modal
    setEditingFarm(farm);
    if (farm) {
      setFormData({
        name: farm.name || "",
        areaInHectares: farm.areaInHectares || "",
        ownerId: farm.ownerId || "",
        profileId: farm.profile?.id || "",
        cropIds: farm.cropIds || [],
      });
    } else {
      setFormData({
        name: "",
        areaInHectares: "",
        ownerId: "",
        profileId: "",
        cropIds: [],
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingFarm(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      areaInHectares: Number(formData.areaInHectares),
      ownerId: formData.ownerId ? Number(formData.ownerId) : null,
      profileId: formData.profileId ? Number(formData.profileId) : null,
      cropIds: formData.cropIds.map((id) => Number(id)),
    };

    try {
      if (editingFarm) {
        await api.put(`/farms/${editingFarm.id}`, payload);
      } else {
        await api.post("/farms", payload);
      }
      fetchFarms();
      closeModal();
    } catch (err) {
      console.error("Error saving farm:", err);
      alert("Failed to save farm. Check console for details.");
    }
  };

  const handleDelete = async (farm) => {
    if (role !== "ADMIN" && role !== "FARMER") return; // <-- Only Admin or Farmer can delete
    if (!window.confirm(`Are you sure you want to delete ${farm.name}?`)) return;
    try {
      await api.delete(`/farms/${farm.id}`);
      fetchFarms();
    } catch (err) {
      console.error("Error deleting farm:", err);
    }
  };

  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Farm Name", accessor: "name" },
    { header: "Area (Ha)", accessor: "areaInHectares" },
    {
      header: "Owner",
      accessor: "owner",
      render: (row) =>
        row.ownerFirstName || row.ownerLastName
          ? `${row.ownerFirstName || ""} ${row.ownerLastName || ""}`
          : "N/A",
    },
    {
      header: "Profile",
      accessor: "profile",
      render: (row) => row.profile?.soilType || "N/A",
    },
    {
      header: "Crops",
      accessor: "crops",
      render: (row) =>
        Array.isArray(row.cropNames) && row.cropNames.length > 0
          ? row.cropNames.join(", ")
          : "N/A",
    },
  ];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Farms</h2>
        {(role === "ADMIN" || role === "FARMER") && (
          <Button onClick={() => openModal()}>Add Farm</Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={farms}
        loading={loading}
        onEdit={openModal}
        onDelete={handleDelete}
      />

      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={() => setPage((prev) => Math.max(prev - 1, 0))} disabled={page === 0}>
          Previous
        </Button>
        <Button onClick={() => setPage((prev) => prev + 1)}>Next</Button>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingFarm ? "Edit Farm" : "Add Farm"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Farm Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="number"
                name="areaInHectares"
                placeholder="Area in hectares"
                value={formData.areaInHectares}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />

              <select
                name="ownerId"
                value={formData.ownerId || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select Owner</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.firstName} {o.lastName}
                  </option>
                ))}
              </select>

              <select
                name="profileId"
                value={formData.profileId || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select Profile</option>
                {profiles.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.soilType} ({p.irrigationType})
                  </option>
                ))}
              </select>

              <select
                name="cropIds"
                value={formData.cropIds}
                onChange={handleChange}
                multiple
                className="w-full border px-3 py-2 rounded"
              >
                {crops.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.variety})
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2">
                <Button type="button" onClick={closeModal} className="bg-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white">
                  {editingFarm ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
