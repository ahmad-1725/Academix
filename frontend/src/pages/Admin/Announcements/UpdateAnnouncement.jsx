import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const UpdateAnnouncementModal = ({ isOpen, onClose, onSave, announcement }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    postedBy: "",
  });

  useEffect(() => {
    if (announcement) {
      setFormData({
        title: announcement.title || "",
        description: announcement.description || "",
        date: announcement.date || "",
        postedBy: announcement.postedBy || "Admin",
      });
    }
  }, [announcement]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!announcement || !announcement._id) {
      showAlert({ message: "Invalid announcement." });
      return;
    }

    try {
      const { title, description, date, postedBy } = formData;
      const response = await axios.put(
        `${hostURL}/admin/announcements/${announcement._id}`, // ✅ send ID
        { title, description, date, postedBy },
        { headers: { authToken: token } }
      );

      if (response.data.success) {
        const updatedAnnouncement = response.data.announcement;
        onSave(updatedAnnouncement);
        onClose();
      }
    } catch (error) {
      console.error(error);
      showAlert({ message: "Failed to update announcement." });
    }
  };

  if (!isOpen) return null;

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
          <h5 className="fw-bold m-0">Edit Announcement</h5>
          <button className="btn btn-sm" onClick={onClose}>✖</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Title</label>
            <input
              name="title"
              className="form-control rounded-pill px-3 py-2"
              value={formData.title}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              rows="3"
              className="form-control"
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

          <button className="btn btn-primary w-100">Save Changes</button>
        </form>
      </div>
    </div>
  );
};

export default UpdateAnnouncementModal;
