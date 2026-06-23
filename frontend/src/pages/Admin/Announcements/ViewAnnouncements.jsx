import { useEffect, useState } from "react";
import { useAlert } from "../../../context/AlertContext";
import AddAnnouncementModal from "./AddAnnouncement";
import UpdateAnnouncementModal from "./UpdateAnnouncement";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

const Announcements = () => {

  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);

  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);
  const [announcements, setAnnouncements] = useState([]);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    const fetchAnnoucements = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`${hostURL}/admin/announcements`, {
          headers: { authToken: token }
        })
        setAnnouncements(response.data.announcements || []);
      } catch (error) {
        setError("Failed to load Aanouncements.");
      } finally {
        setLoading(false);
      }
    }
    if (token)
      fetchAnnoucements();
  }, [token]);

  const handleAdd = (announcement) => {
    setAnnouncements([...announcements, announcement]);
  };

  const handleEdit = (announcement) => {
    setEditingAnnouncement(announcement);
    setIsEditOpen(true);
  };

  const handleEditSave = (updatedAnnouncement) => {
    setAnnouncements((prev) =>
      prev.map((a) =>
        a.id === updatedAnnouncement.id ? updatedAnnouncement : a
      )
    );
  };

  const handleDelete = (announcementId) => {
    showAlert({
      message: "Are you sure you want to delete this announcement?",
      onConfirm: async () => {
        try {
          await axios.delete(`${hostURL}/admin/announcements/${announcementId}`, {
            params: { role: 'admin' },
            headers: { authToken: token },
          });
          setAnnouncements((prev) => prev.filter((a) => a._id !== announcementId));
        } catch (err) {
          showAlert({ message: "Failed to delete announcement." });
        }
      },
    });
  };

  if (loading) return <p className="text-center py-4">Loading announcements...</p>;
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div>

      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold">Announcements</h2>
            <p className="text-muted">Manage school/college announcements.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
            + Add Announcement
          </button>
        </div>

        {/* Announcements List */}
        <div className="row">
          {announcements.length === 0 ? (
            <p className="text-center text-muted">No announcements yet.</p>
          ) : (
            announcements.map((a) => (
              <div className="col-md-4 mb-4" key={a._id}>
                <div className="card shadow-sm border-0 p-3">
                  <h5 className="fw-bold">{a.title}</h5>
                  <p className="text-muted" style={{ fontSize: "14px" }}>
                    {new Date(a.date).toLocaleDateString()}
                    {" • "}
                    <span className="fw-semibold">{a.postedBy}</span>
                  </p>
                  <p>{a.description}</p>

                  <div className="d-flex justify-content-end">
                    <button
                      className="btn btn-sm btn-info me-2"
                      onClick={() => handleEdit(a)}
                    >
                      Edit
                    </button>

                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(a._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modals */}
      <AddAnnouncementModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAdd}
      />

      <UpdateAnnouncementModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleEditSave}
        announcement={editingAnnouncement}
      />
    </div>
  );
};

export default Announcements;
