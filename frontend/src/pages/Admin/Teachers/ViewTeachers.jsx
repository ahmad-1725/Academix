import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import AddTeacherModal from "./AddTeacher";
import UpdateTeacherModal from "./UpdateTeacher";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const Teachers = () => {
  const { token } = useAuth();
  const { showAlert } = useAlert();

  //states for sidebar and modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);

  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    const fetchTeachers = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`${hostURL}/admin/users`,
          {
            params: { role: "teacher" },
            headers: { authToken: token }
          }
        );

        setTeachers(response.data.users);
      } catch (error) {
        setError("Failed to fetch teachers.");
      } finally {
        setLoading(false);
      }
    }

    if (token)
      fetchTeachers();
  }, [token])


  const handleDelete = (teacherId) => {
    console.log(teacherId);
    showAlert({
      message: "Are you sure you want to delete this teacher?",
      onConfirm: async () => {
        try {
          await axios.delete(`${hostURL}/admin/user/${teacherId}`, {
            headers: { authToken: token }
          });
          setTeachers((prev) =>
            prev.filter((teacher) => teacher._id !== teacherId)
          );
        } catch (error) {
          showAlert({ message: "Failed to delete teacher." });
        }
      },
      onCancel: () => { },
    })
  }

  const handleEdit = (teacher) => {
    setEditingTeacher(teacher);
    setIsEditModalOpen(true);
  }

  const handleEditTeacher = (updatedTeacher) => {
    setTeachers((prev) =>
      prev.map((t) => (t.id === updatedTeacher.id ? updatedTeacher : t))
    );
  };
  const handleAddTeacher = (newTeacher) => {
    setTeachers([...teachers, newTeacher]);
  }

  if (loading) return <p className="text-center py-4">Loading Teachers...</p>;
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div>

      {/* Main content */}
      <div className="container py-4">

        {/* Header */}
        <div className="mb-4 d-flex justify-content-between align-items-center">
          <div>
            <h2 className="fw-bold">Teachers</h2>
            <p className="text-muted">Manage all teachers in the system.</p>
          </div>
          {/* Add Teacher Form */}
          <button className="btn btn-primary" onClick={() => setIsAddModalOpen(true)}>+ Add Teacher</button>
        </div>
        {/* Teachers Table */}
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.length === 0 ? (
                    <tr>
                      <td colSpan="4" className="text-center text-muted">
                        No teachers found.
                      </td>
                    </tr>
                  ) : (
                    teachers.map((teacher, index) => (
                      <tr key={teacher._id}>
                        <td>{index + 1}</td>
                        <td>{teacher.name}</td>
                        <td>{teacher.email}</td>
                        <td>
                          <button className="btn btn-sm btn-info me-2" onClick={() => handleEdit(teacher)}
                          >Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(teacher._id)}
                          >Delete</button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
      <AddTeacherModal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} onAdd={handleAddTeacher} />
      <UpdateTeacherModal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} onSave={handleEditTeacher} teacher={editingTeacher} />
    </div>
  );
};

export default Teachers;
