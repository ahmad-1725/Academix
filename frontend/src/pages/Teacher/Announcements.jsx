import React, { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import axios from 'axios';

const TeacherAnnouncements = () => {

  const { token } = useAuth();
  const [announcements, setAnnouncements] = useState([]);

  const [loading, setLoading] = useState(null);
  const [error, setError] = useState(null);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token)
      return

    const fetchData = async () => {
      try {
        setLoading(true);

        const res = await axios.get(`${hostURL}/announcements`, {
          headers: { authToken: token }
        });

        setAnnouncements(res.data.announcements);
      } catch (error) {
        setError("Failed to load announcements");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [token]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-3">Loading...</p>
      </div>
    );
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div>

      <div className="container py-4">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h2 className="fw-bold">Announcements</h2>
            <p className="text-muted">College announcements.</p>
          </div>
        </div>

        {/* Announcements List */}
        <div className="row">
          {
            announcements.length === 0 ? (<p className="text-center text-muted">No announcements yet.</p>) : 
            (
              announcements.map((announcement) => (
                <div className="col-md-4 mb-4" key={announcement._id}>
                  <div className="card shadow-sm border-0 p-3">
                    <h5 className="fw-bold">{announcement.title}</h5>
                    <p className="text-muted" style={{ fontSize: "14px" }}>
                      {new Date(announcement.date).toLocaleDateString()}
                      {" • "}
                      <span className="fw-semibold">{announcement.postedBy}</span>
                    </p>
                    <p>{announcement.description}</p>
                  </div>
                </div>
              ))
            )}
        </div>
      </div>
    </div>
  );
};

export default TeacherAnnouncements