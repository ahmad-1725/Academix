const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const ClassModel = require('../models/Class');
const Course = require('../models/Course');
const { fetchUser, requireRole } = require('../middleware/fetchUser');
const Class = require('../models/Class');
const Announcement = require('../models/Announcement');


// Create Teacher or Student - done
router.post('/create-user', async (req, res) => {
  try {
    const { rollNo, name, email, password, role } = req.body;

    if (!["teacher", "student"].includes(role)) {
      return res.status(400).json({ error: "Admin cannot create another admin." });
    }

    // Check if email already exists
    const doesExist = await User.findOne({ email });
    if (doesExist) {
      return res.status(400).json({ error: "User already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Build newUser object
    const newUserData = { name, email, password: hashedPassword, role };
    if (role === "student") {
      if (!rollNo) return res.status(400).json({ error: "rollNo is required for students." });
      newUserData.rollNo = rollNo;
    }

    // Create user
    const newUser = await User.create(newUserData);

    res.json({ success: true, user: newUser });
  } catch (error) {
    console.error("Create User Error:", error);
    res.status(500).json({ error: error.message || "Internal Server Error" });
  }
});


router.put('/update-user', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { id, rollNo, name, email, password, role } = req.body;

    // Must identify user by _id
    const userToUpdate = await User.findById(id);
    if (!userToUpdate) {
      return res.status(404).json({ error: "User does not exist" });
    }

    // Prepare updated fields
    let updatedFields = {};

    if (name) updatedFields.name = name;
    if (email) updatedFields.email = email;

    if (role) {
      if (role === 'admin') {
        return res.status(400).json({ error: "Admin cannot update admin role." });
      }
      updatedFields.role = role;
    }

    const effectiveRole = role || userToUpdate.role;

    // Student must have rollNo
    if (effectiveRole === 'student') {
      updatedFields.rollNo = rollNo || userToUpdate.rollNo;
    } else {
      updatedFields.rollNo = undefined;
    }

    // Password update
    if (password) {
      const salt = await bcrypt.genSalt(10);
      updatedFields.password = await bcrypt.hash(password, salt);
    }

    // Update user
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: updatedFields },
      { new: true }
    );

    res.json({ success: true, user: updatedUser });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// Get All Users
router.get('/users', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.query; // e.g., /users?role=student
    let query = {};
    if (role) {
      query.role = role; // filter by role if provided
    }
    const users = await User.find(query).select("-password");
    res.json({ success: true, users });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
})
//DELETE USER
router.delete("/user/:id", fetchUser, requireRole("admin"),
  async (req, res) => {
    try {
      const user = await User.findByIdAndDelete(req.params.id);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Internal Server Error" });
    }
  }
);

// Create Class
router.post('/create-class', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { className, teacherId, studentIds } = req.body;

    // Validate teacher
    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      return res.status(400).json({ error: "Invalid teacher ID" });
    }

    // Create class
    let createdClass = new ClassModel({
      className,
      teacher: teacherId,
      students: studentIds || []
    });

    // Save first
    await createdClass.save();

    // Populate teacher and students
    createdClass = await ClassModel.findById(createdClass._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.json({ success: true, createdClass });

  } catch (error) {
    console.error("Create Class Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get All Classes
router.get('/classes', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const classes = await ClassModel.find()
      .populate('teacher', 'name email')
      .populate('students', 'name email')
      .populate('courses', 'title courseCode');
    res.json({ success: true, classes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//add students to class 
router.post('/class/add-student/:classId', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { classId } = req.params;
    const { studentIds } = req.body;

    const classData = await ClassModel.findById(classId);
    if (!classData) {
      return res.status(400).json({ error: "Class not found " });
    }

    const existingIds = classData.students.map(s => s.toString());

    // Remove duplicates
    const newStudents = studentIds.filter(id => !existingIds.includes(id));

    if (newStudents.length === 0) {
      return res.status(400).json({ error: "All students are already in this class" });
    }

    classData.students.push(...newStudents);
    await classData.save();

    res.json({ success: true, class: classData });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update Class
router.put('/update-class/:id', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { teacherId, studentIds, className } = req.body;

    const classData = await ClassModel.findById(req.params.id);
    if (!classData) return res.status(404).json({ error: 'Class not found' });

    if (teacherId) {
      const teacher = await User.findById(teacherId);
      if (!teacher || teacher.role !== 'teacher')
        return res.status(400).json({ error: 'Invalid teacher ID' });
      classData.teacher = teacherId;
    }

    if (studentIds) classData.students = studentIds;
    if (className) classData.className = className;

    await classData.save();

    // Populate teacher and students before returning
    const populatedClass = await ClassModel.findById(classData._id)
      .populate('teacher', 'name email')
      .populate('students', 'name email');

    res.json({ success: true, class: populatedClass });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});


// Delete Class
router.delete('/delete-class/:id', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const deleted = await ClassModel.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Class not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

//create course
router.post('/create-course', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { courseCode, title, description, classId, teacherId } = req.body;

    const teacher = await User.findById(teacherId);
    if (!teacher || teacher.role !== "teacher") {
      return res.status(400).json({ error: "Invalid teacher ID" });
    }

    const classObj = await ClassModel.findById(classId);
    if (!classObj) {
      return res.status(400).json({ error: "Invalid class ID" });
    }

    const newCourse = await Course.create({
      courseCode,
      title,
      description,
      classId,
      taughtBy: teacherId
    });

    classObj.courses.push(newCourse._id);
    await classObj.save();

    const populatedCourse = await Course.findById(newCourse._id)
      .populate("classId", "className")
      .populate("taughtBy", "name email");

    res.json({ success: true, course: populatedCourse });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get All Courses
router.get('/courses', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const courses = await Course.find()
      .populate('taughtBy', 'name email')
      .populate('classId', 'className');
    res.json({ success: true, courses });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update Course
router.put('/update-course/:id', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const { title, description, classId, teacherId } = req.body;

    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (title) course.title = title;
    if (description) course.description = description;

    if (teacherId) {
      const teacher = await User.findById(teacherId);
      if (!teacher || teacher.role !== 'teacher') return res.status(400).json({ error: 'Invalid teacher ID' });
      course.taughtBy = teacherId;
    }

    if (classId) {
      const classObj = await ClassModel.findById(classId);
      if (!classObj) return res.status(400).json({ error: 'Invalid class ID' });
      course.classId = classId;
    }

    await course.save();

    // ✅ Populate teacher and class before sending
    const populatedCourse = await Course.findById(course._id)
      .populate('taughtBy', 'name email') // populate teacher
      .populate('classId', 'className'); // populate class

    res.json({ success: true, course: populatedCourse });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});



// Delete Course
router.delete('/delete-course/:id', fetchUser, requireRole('admin'), async (req, res) => {
  try {
    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Course not found' });
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = router;