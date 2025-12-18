import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import DataTable from "../components/Table/DataTable";
import Button from "../components/Button";
import api from "../api/api";

export default function FarmProfilesPage() {
  const [profiles, setProfiles] = useState([]);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);

  const [formData, setFormData] = useState({
    soilType: "",
    irrigationType: "",
    notes: "",
  });

  const role = localStorage.getItem("role"); // ✅ role from login

  useEffect(() => {
    fetchProfiles();
  }, [page]);

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/cropProfiles?page=${page}&size=5`);
      setProfiles(res.data.content || []);
    } catch (err) {
      console.error("Failed to fetch profiles:", err);
      setProfiles([]);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- FORM HANDLERS ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openModal = (profile = null) => {
    if (role !== "ADMIN" && role !== "FARMER") return; // 🔐 role check

    setEditingProfile(profile);
    if (profile) {
      setFormData({
        soilType: profile.soilType || "",
        irrigationType: profile.irrigationType || "",
        notes: profile.notes || "",
      });
    } else {
      setFormData({ soilType: "", irrigationType: "", notes: "" });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingProfile(null);
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProfile) {
        await api.put(`/cropProfiles/${editingProfile.id}`, formData);
      } else {
        await api.post("/cropProfiles/create", formData);
      }
      fetchProfiles();
      closeModal();
    } catch (err) {
      console.error("Error saving profile:", err);
      alert("Failed to save profile. Check console.");
    }
  };

  // ---------------- DELETE ----------------
  const handleDelete = async (profile) => {
    if (role !== "ADMIN" && role !== "FARMER") return; // 🔐 role check
    if (!window.confirm("Are you sure you want to delete this profile?")) return;
    try {
      await api.delete(`/cropProfiles/${profile.id}`);
      fetchProfiles();
    } catch (err) {
      console.error("Error deleting profile:", err);
    }
  };

  // ---------------- TABLE ----------------
  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Soil Type", accessor: "soilType" },
    { header: "Irrigation Type", accessor: "irrigationType" },
    { header: "Notes", accessor: "notes" },
  ];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Farm Profiles</h2>
        {(role === "ADMIN" || role === "FARMER") && (
          <Button onClick={() => openModal()}>Add Profile</Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={profiles}
        loading={loading}
        onEdit={openModal}
        onDelete={handleDelete}
      />

      {/* Pagination */}
      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={() => setPage((p) => Math.max(p - 1, 0))} disabled={page === 0}>
          Previous
        </Button>
        <Button onClick={() => setPage((p) => p + 1)}>Next</Button>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingProfile ? "Edit Profile" : "Add Profile"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="soilType"
                placeholder="Soil Type"
                value={formData.soilType}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="text"
                name="irrigationType"
                placeholder="Irrigation Type"
                value={formData.irrigationType}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />
              <textarea
                name="notes"
                placeholder="Notes"
                value={formData.notes}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />

              <div className="flex justify-end gap-2">
                <Button type="button" onClick={closeModal} className="bg-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white">
                  {editingProfile ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
