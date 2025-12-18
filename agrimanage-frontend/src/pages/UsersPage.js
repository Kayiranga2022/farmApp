import React, { useEffect, useState } from "react";
import Layout from "../components/Layout/Layout";
import DataTable from "../components/Table/DataTable";
import Button from "../components/Button";
import api from "../api/api";

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    locationId: "",
  });

  const role = localStorage.getItem("role"); // <-- Get role from token

  useEffect(() => {
    fetchUsers();
    fetchLocations();
  }, []);

  // ---------------- FETCH USERS ----------------
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/users?page=0&size=10");
      setUsers(res.data?.content || []);
    } catch (err) {
      console.error(err);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  // ---------------- FETCH LOCATIONS ----------------
  const fetchLocations = async () => {
    try {
      const res = await api.get("/locations?page=0&size=900");
      setLocations(res.data?.content || []);
    } catch (err) {
      console.error(err);
      setLocations([]);
    }
  };

  // ---------------- HELPERS ----------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const openModal = (user = null) => {
    if (role !== "ADMIN") return; // <-- Only Admin can open modal
    setEditingUser(user);
    if (user) {
      setFormData({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        locationId: user.locationId || "",
      });
    } else {
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        locationId: "",
      });
    }
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  // ---------------- SUBMIT ----------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      location: formData.locationId ? { id: Number(formData.locationId) } : null,
    };

    try {
      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);
      } else {
        await api.post("/users", payload);
      }
      fetchUsers();
      closeModal();
    } catch (err) {
      console.error(err);
      alert("Failed to save user");
    }
  };

  const handleDelete = async (user) => {
    if (role !== "ADMIN") return; // <-- Only Admin can delete
    if (!window.confirm("Delete this user?")) return;
    try {
      await api.delete(`/users/${user.id}`);
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------- TABLE COLUMNS ----------------
  const columns = [
    { header: "ID", accessor: "id" },
    { header: "First Name", accessor: "firstName" },
    { header: "Last Name", accessor: "lastName" },
    { header: "Email", accessor: "email" },
    { header: "Location", accessor: "locationName" },
  ];

  return (
    <Layout>
      <div className="flex justify-between mb-4">
        <h2 className="text-2xl font-bold">Users</h2>
        {role === "ADMIN" && <Button onClick={() => openModal()}>Add User</Button>} {/* Only admin */}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <DataTable
          columns={columns}
          data={users}
          onEdit={openModal}
          onDelete={handleDelete}
        />
      )}

      {/* ---------------- MODAL ---------------- */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingUser ? "Edit User" : "Add User"}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />

              <input
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />

              <input
                name="email"
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="w-full border p-2 rounded"
                required
              />

              <select
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Location</option>
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2">
                <Button type="button" onClick={closeModal}>
                  Cancel
                </Button>
                <Button type="submit">
                  {editingUser ? "Update" : "Add"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}

