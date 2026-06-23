import { useEffect, useState } from "react";
import { useAlert } from "../../../context/AlertContext";
import { useAuth } from "../../../context/AuthContext";
import AddClassModal from "./AddClass";
import UpdateClassModal from "./UpdateClass";
import AddStudentToClassModal from "./AddStudentToClass";
import ViewStudentsModal from './ViewStudentsModal';
import axios from "axios";

const Classes = () => {
  const { showAlert } = useAlert();
  const { token } = useAuth();

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingClass, setEditingClass] = useState(null);

  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [classForAddingStudents, setClassForAddingStudents] = useState(null);

  const [viewStudentsOpen, setViewStudentsOpen] = useState(false);
  const [studentsToView, setStudentsToView] = useState([]);


  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  // Fetch all classes
  useEffect(() => {
    if (!token) return;

    const fetchClasses = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${hostURL}/admin/classes`, {
          headers: { authToken: token },
        });
        setClasses(res.data.classes || []);
      } catch (err) {
        setError("Failed to fetch classes.");
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, [token]);

  // Add a new class
  const handleAdd = (newClass) => {
    setClasses(prev => [...prev, newClass]);
  };

  // Edit class
  const handleEdit = (cls) => {
    setEditingClass(cls);
    setIsEditOpen(true);
  };

  const handleUpdate = (updatedClass) => {
    setClasses(prev =>
      prev.map(cls => (cls._id === updatedClass._id ? updatedClass : cls))
    );
  };

  // Delete class
  const handleDelete = (id) => {
    showAlert({
      message: "Are you sure you want to delete this class?",
      onConfirm: async () => {
        try {
          await axios.delete(`${hostURL}/admin/delete-class/${id}`, {
            headers: { authToken: token },
          });
          setClasses(prev => prev.filter(cls => cls._id !== id));
        } catch (err) {
          showAlert({ message: "Failed to delete class." });
        }
      },
    });
  };

  // Add students to class
  const handleAddStudents = (cls) => {
    setClassForAddingStudents(cls);
    setIsAddStudentOpen(true);
  };

  if (loading) return <p className="text-center py-4">Loading Classes...</p>;
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div className="container py-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="fw-bold">Classes</h2>
          <p className="text-muted">Manage all classes in the system.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
          + Add Class
        </button>
      </div>

      {/* Classes Table */}
      <div className="card shadow-sm border-0">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>#</th>
                  <th>Class Name</th>
                  <th>Teacher</th>
                  <th>Students</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {classes.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center text-muted">
                      No classes found.
                    </td>
                  </tr>
                ) : (
                  classes.map((cls, index) => (
                    <tr key={cls._id}>
                      <td>{index + 1}</td>
                      <td>{cls.className}</td>
                      <td>{cls.teacher?.name || "No teacher"}</td>
                      <td>
                        {cls.students?.length > 0 ?
                          (
                            <button
                              className="btn btn-sm btn-outline-primary rounded-pill px-3 py-1"
                              onClick={() => {
                                setStudentsToView(cls.students);
                                setViewStudentsOpen(true);
                              }}
                              style={{ fontSize: "0.85rem", fontWeight: "500" }}
                            >
                              View Students
                              <span className="badge bg-primary text-white ms-2">
                                {cls.students.length}
                              </span>
                            </button>
                          ) :
                          (
                            <span className="text-muted">No students</span>
                          )}
                      </td>


                      <td>
                        <button className="btn btn-sm btn-info me-2" onClick={() => handleEdit(cls)}>
                          Edit
                        </button>
                        <button className="btn btn-sm btn-danger me-2" onClick={() => handleDelete(cls._id)}>
                          Delete
                        </button>
                        <button className="btn btn-sm btn-success" onClick={() => handleAddStudents(cls)}>
                          Add Students
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddClassModal isOpen={isAddOpen} onClose={() => setIsAddOpen(false)} onAdd={handleAdd} />
      <UpdateClassModal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} onSave={handleUpdate} classData={editingClass} />
      <AddStudentToClassModal
        isOpen={isAddStudentOpen}
        onClose={() => setIsAddStudentOpen(false)}
        classData={classForAddingStudents}
        onUpdate={(updatedClass) =>
          setClasses(prev => prev.map(c => c._id === updatedClass._id ? updatedClass : c))
        }
      />
      <ViewStudentsModal
        isOpen={viewStudentsOpen}
        onClose={() => setViewStudentsOpen(false)}
        students={studentsToView}
      />

    </div>
  );
};

export default Classes;
