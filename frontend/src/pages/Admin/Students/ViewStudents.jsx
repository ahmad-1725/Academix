import { useEffect, useState } from "react";
import { useAlert } from "../../../context/AlertContext";
import { useAuth } from "../../../context/AuthContext";
import AddStudentModal from "./AddStudent";
import UpdateStudentModal from "./UpdateStudent";
import axios from "axios";

const Students = () => {
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);

  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch students
        const studentRes = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "student" },
          headers: { authToken: token },
        });

        // Fetch classes
        const classRes = await axios.get(`${hostURL}/admin/classes`, {
          headers: { authToken: token },
        });

        const classMap = {};
        classRes.data.classes.forEach(cls => {
          cls.students.forEach(student => {
            classMap[student._id] = cls.className; // map studentId => className
          });
        });

        // Attach className to each student
        const studentsWithClass = studentRes.data.users.map(student => ({
          ...student,
          className: classMap[student._id] || "No class",
        }));

        setStudents(studentsWithClass);
        setClasses(classRes.data.classes || []);
      } catch (error) {
        setError("Failed to fetch students or classes.");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchData();
  }, [token]);

  const handleAdd = (newStudent) => {
    // Attach className if classId exists
    const className = classes.find(c => c._id === newStudent.classId)?.className || "No class";
    setStudents([...students, { ...newStudent, className }]);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setIsEditOpen(true);
  };

  const handleEditStudent = (updatedStudent) => {
    const className = classes.find(c => c._id === updatedStudent.classId)?.className || "No class";
    setStudents((prev) =>
      prev.map((student) => student._id === updatedStudent._id
        ? { ...updatedStudent, className }
        : student
      )
    );
  };

  const handleDelete = (studentId) => {
    showAlert({
      message: "Are you sure you want to delete this student?",
      onConfirm: async () => {
        try {
          await axios.delete(`${hostURL}/admin/user/${studentId}`, {
            headers: { authToken: token },
          });
          setStudents(prev => prev.filter(s => s._id !== studentId));
        } catch (error) {
          showAlert({ message: "Failed to delete student." });
        }
      },
    });
  };

  if (loading) return <p className="text-center py-4">Loading students...</p>;
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div>
      <div className="container py-4">
        <div className="mb-4 d-flex justify-content-between align-items-center">
          <div>
            <h2 className="fw-bold">Students</h2>
            <p className="text-muted">Manage all students in the system.</p>
          </div>
          <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>+ Add Student</button>
        </div>

        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Class</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center text-muted">No students found.</td>
                    </tr>
                  ) : (
                    students.map((student, index) => (
                      <tr key={student._id}>
                        <td>{index + 1}</td>
                        <td>{student.rollNo}</td>
                        <td>{student.name}</td>
                        <td>{student.email}</td>
                        <td>{student.className}</td>
                        <td>
                          <button className="btn btn-sm btn-info me-2" onClick={() => handleEdit(student)}>Edit</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(student._id)}>Delete</button>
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

      <AddStudentModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAdd}
      />
      <UpdateStudentModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleEditStudent}
        student={editingStudent}
      />
    </div>
  );
};

export default Students;
