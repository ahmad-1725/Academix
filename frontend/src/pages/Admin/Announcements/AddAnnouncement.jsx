import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";
import React from "react";


const AddAnnouncementModal = ({ isOpen, onClose, onAdd }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    postedBy: "Admin",
  });

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { title, description, date, postedBy } = formData;

    if (!title || !description || !date) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await axios.post(
        `${hostURL}/admin/announcements`,
        { title, description, date, postedBy },
        { headers: { authToken: token } }
      );

      if (response.data.success) {
        const newAnnouncement = response.data.announcement;

        // Pass new announcement data to parent
        onAdd(newAnnouncement);
        showAlert({ message: "Announcement added successfully!" });

        // Reset form
        setFormData({ title: "", description: "", date: "", postedBy: "Admin" });
        onClose();
      }
    } catch (error) {
      showAlert({ message: "Failed to add announcement." });
    }
  };

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1050,
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: "430px",
          maxWidth: "90%",
          borderRadius: "16px",
          background: "#fff",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h5 className="fw-bold m-0">Add Announcement</h5>
          <button className="btn btn-sm" onClick={onClose}>
            ✖
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              name="title"
              className="form-control rounded-pill px-3 py-2"
              placeholder="Enter title"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control"
              rows="3"
              placeholder="Enter details"
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Date</label>
            <input
              type="date"
              name="date"
              className="form-control rounded-pill px-3 py-2"
              value={formData.date}
              onChange={handleChange}
            />
          </div>

          <button
            type="submit"
            className="btn w-100 text-white py-2 rounded-pill"
            style={{
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              border: "none",
            }}
          >
            Add Announcement
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddAnnouncementModal;
