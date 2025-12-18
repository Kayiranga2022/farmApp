import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import DataTable from "../components/Table/DataTable";
import Button from "../components/Button";
import api from "../api/api";

export default function LocationsPage() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    code: "",
    parentId: "",
  });

  const role = localStorage.getItem("role"); // Get role from login

  // Fetch locations
  useEffect(() => {
    fetchLocations();
  }, [page]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/locations?page=${page}&size=10`);
      setLocations(res.data.content || []);
    } catch (err) {
      console.error("Error fetching locations", err);
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  // Build parent paths for dropdown
  const buildLocationPaths = (locs) => {
    const paths = {};
    const locById = {};
    locs.forEach((loc) => (locById[loc.id] = loc));

    locs.forEach((loc) => {
      let path = loc.name;
      let parentId = loc.parentId;
      let depth = 0;
      while (parentId && depth < 10) {
        const parent = locById[parentId];
        if (!parent) break;
        path = `${parent.name} → ${path}`;
        parentId = parent.parentId;
        depth++;
      }
      paths[loc.id] = path;
    });

    return paths;
  };

  const locationPaths = buildLocationPaths(locations);

  // Form handlers
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const openModal = (location = null) => {
    if (role !== "ADMIN") return; // Only Admin can open modal
    setEditingLocation(location);
    if (location) {
      setFormData({
        name: location.name || "",
        type: location.type || "",
        code: location.code || "",
        parentId: location.parentId ? String(location.parentId) : "",
      });
    } else {
      setFormData({ name: "", type: "", code: "", parentId: "" });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingLocation(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      type: formData.type,
      code: formData.code,
      parentId: formData.parentId ? Number(formData.parentId) : null,
    };

    try {
      let savedLocation;
      if (editingLocation) {
        const res = await api.put(`/locations/update/${editingLocation.id}`, payload);
        savedLocation = res.data;
        setLocations((prev) =>
          prev.map((loc) => (loc.id === savedLocation.id ? savedLocation : loc))
        );
      } else {
        const res = await api.post("/locations/create", payload);
        savedLocation = res.data;
        setLocations((prev) => [savedLocation, ...prev]);
      }
      closeModal();
    } catch (err) {
      console.error("Error saving location", err);
      alert("Failed to save location. Check console for details.");
    }
  };

  const handleDelete = async (location) => {
    if (role !== "ADMIN") return; // Only Admin can delete
    if (!window.confirm(`Are you sure you want to delete ${location.name}?`)) return;
    try {
      await api.delete(`/locations/${location.id}`);
      setLocations((prev) => prev.filter((loc) => loc.id !== location.id));
    } catch (err) {
      console.error("Error deleting location", err);
    }
  };

  // Table columns
  const columns = [
    { header: "ID", accessor: "id" },
    { header: "Name", accessor: "name" },
    { header: "Type", accessor: "type" },
    { header: "Code", accessor: "code" },
    {
      header: "Parent",
      accessor: "parent",
      render: (row) => (row.parentId ? locationPaths[row.parentId] : "N/A"),
    },
  ];

  return (
    <Layout>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Locations</h2>
        {role === "ADMIN" && <Button onClick={() => openModal()}>Add Location</Button>}
      </div>

      {loading ? (
        <p>Loading locations...</p>
      ) : (
        <DataTable
          columns={columns}
          data={locations}
          onEdit={openModal}
          onDelete={handleDelete}
        />
      )}

      {/* Pagination */}
      <div className="flex justify-end gap-2 mt-4">
        <Button onClick={() => setPage(Math.max(page - 1, 0))}>Previous</Button>
        <Button onClick={() => setPage(page + 1)}>Next</Button>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingLocation ? "Edit Location" : "Add Location"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                name="name"
                placeholder="Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="text"
                name="type"
                placeholder="Type"
                value={formData.type}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                type="text"
                name="code"
                placeholder="Code"
                value={formData.code}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              />

              {/* Parent dropdown */}
              <select
                name="parentId"
                value={formData.parentId || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select Parent Location</option>
                {locations
                  .filter((loc) => loc.id !== (editingLocation ? editingLocation.id : 0))
                  .map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {locationPaths[loc.id]}
                    </option>
                  ))}
              </select>

              <div className="flex justify-end gap-2">
                <Button type="button" onClick={closeModal} className="bg-gray-300">
                  Cancel
                </Button>
                <Button type="submit" className="bg-blue-600 text-white">
                  {editingLocation ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
