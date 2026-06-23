import { useEffect, useState } from "react";
import { useAlert } from "../../../context/AlertContext";
import AddCourseModal from "./AddCourse";
import UpdateCourseModal from "./UpdateCourse";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

const Courses = () => {

  const { showAlert } = useAlert();
  const { token } = useAuth();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);

        const response = await axios.get(`${hostURL}/admin/courses`,
          {
            headers: { authToken: token }
          }
        );
        setCourses(response.data.courses);
      } catch (error) {
        setError("Failed to fetch courses.");
      } finally {
        setLoading(false);
      }
    }
    const fetchData = async () => {
      try {
        const classRes = await axios.get(`${hostURL}/admin/classes`, {
          headers: { authToken: token },
        });

        const teacherRes = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "teacher" },
          headers: { authToken: token },
        });

        setClasses(classRes.data.classes || []);
        setTeachers(teacherRes.data.users || []);
      } catch (error) {
        alert("Failed to load class/teacher data.");
      }
    };
    if (token) {
      fetchCourses();
      fetchData();
    }
  }, [token]);

  const handleAdd = (newCourse) => {
    setCourses([...courses, newCourse]);
  };

  const handleEdit = (course) => {
    setEditingCourse(course);
    setIsEditOpen(true);
  };

const handleEditCourse = (updatedCourse) => {
  setCourses((prev) =>
    prev.map((course) =>
      course._id === updatedCourse._id ? updatedCourse : course
    )
  );
};


  const handleDelete = (courseId) => {
    showAlert({
      message: "Are you sure you want to delete this course?",
      onConfirm: async () => {
        try {
          await axios.delete(`${hostURL}/admin/delete-course/${courseId}`, {
            headers: { authToken: token }
          });

          setCourses((prev) => prev.filter((c) => c._id !== courseId));
        } catch (error) {
          showAlert({ message: "Failed to delete course." });
        }
      },
      onCancel: () => { },
    });
  };


  if (loading) return <p className="text-center py-4">Loading Courses...</p>;
  if (error) return <p className="text-danger text-center py-4">{error}</p>;

  return (
    <div>

      <div className="container py-4">

        {/* Header */}
        <div className="mb-4 d-flex justify-content-between align-items-center">
          <div>
            <h2 className="fw-bold">Courses</h2>
            <p className="text-muted">Manage all courses in the system.</p>
          </div>

          <button className="btn btn-primary" onClick={() => setIsAddOpen(true)}>
            + Add Course
          </button>
        </div>

        {/* Table */}
        <div className="card shadow-sm border-0">
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Course Code</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Teacher</th>
                    <th>Classes</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {courses.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center text-muted">
                        No courses found.
                      </td>
                    </tr>
                  ) : (
                    courses.map((course, index) => (
                      <tr key={course._id}>
                        <td>{index + 1}</td>
                        <td>{course.courseCode}</td>
                        <td>{course.title}</td>
                        <td>{course.description}</td>

                        {/* ✅ Show Teacher Name */}
                        <td>{course.taughtBy?.name || "N/A"}</td>

                        {/* ✅ Show Class Name */}
                        <td>{course.classId?.className || "N/A"}</td>

                        {/* Actions */}
                        <td>
                          <button
                            className="btn btn-sm btn-info me-2"
                            onClick={() => handleEdit(course)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDelete(course._id)}
                          >
                            Delete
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
      </div>

      <AddCourseModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdd={handleAdd}
      />

      <UpdateCourseModal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onSave={handleEditCourse}
        course={editingCourse}
      />
    </div>
  );
};

export default Courses;
