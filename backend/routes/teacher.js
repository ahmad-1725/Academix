const express = require('express');
const router = express.Router();
const User = require('../models/User');
const ClassModel = require('../models/Class');
const Course = require('../models/Course');
const Assignment = require('../models/Assignment');
const { fetchUser, requireRole } = require('../middleware/fetchUser');

//Get Classes assigned to teacher
router.get('/classes', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const classes = await ClassModel.find({
      teacher: req.user.id
    })
      .populate("students", "name email")
      .populate("courses", "title courseCode");

    if (!classes) {
      return res.status(400).json({ error: "No classes found" });
    }
    res.json({ success: true, classes })
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

// GET /teacher/classes/:classId/courses
router.get('/classes/:classId/courses', fetchUser, requireRole('teacher'), async (req, res) => {
  const { classId } = req.params;
  try {
    const courses = await Course.find({ classId, taughtBy: req.user.id });
    res.json({ success: true, courses });
  } catch (err) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});


//Get Courses assigned to teacher
router.get('/courses', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const courses = await Course.find({
      taughtBy: req.user.id
    })
      .populate("classId", "className")
      .populate("taughtBy", "name email");

    if (!courses) {
      return res.status(400).json({ error: "No classes found" });
    }
    res.json({ success: true, courses })
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

//Add Assignment to a course
router.post('/courses/:courseId/assignments', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const { title, description, dueDate } = req.body;

    const courseId = req.params.courseId;
    const course = await Course.findById(courseId);

    if (!course || course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized for this course" });
    }
    const assignment = await Assignment.create({
      courseId: courseId,
      title,
      description,
      dueDate
    });

    res.json({ success: true, assignment });
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Get single assignment by ID
router.get('/assignments/:assignmentId', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);

    if (!assignment) return res.status(404).json({ error: "Assignment not found" });

    const course = await Course.findById(assignment.courseId);
    if (!course || course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    res.json({ success: true, assignment });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


//Edit Assignment
router.put('/assignment/:assignmentId', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);

    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    const course = await Course.findById(assignment.courseId);
    if (course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const { title, description, dueDate } = req.body;

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate) assignment.dueDate = dueDate;

    await assignment.save();
    res.json({ success: true, assignment });
  } catch (error) {
    return res.status(403).json({ error: "Not authorized" });
  }
});

//List all assignments in a course
router.get('/assignments/course/:courseId', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.courseId);
    if (!course || course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    const assignments = await Assignment.find({ courseId: req.params.courseId });

    res.json({ success: true, assignments });

  } catch (error) {
    return res.status(403).json({ error: "Not authorized" });
  }
});

//Grade a submission
router.post('/assignment/:assignmentId/grade', fetchUser, requireRole('teacher'), async (req, res) => {
  try {

    const { studentId, grade, feedback, } = req.body;

    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment)
      return res.status(404).json({ error: "Assignmnt not found" });

    const course = await Course.findById(assignment.courseId);
    if (course.taughtBy.toString() !== req.user.id)
      return res.status(403).json({ error: "Not authorized" });

    const submission = assignment.submissions.find(
      sub => sub.studentId.toString() === studentId
    );
    if (!submission) {
      return res.status(404).json({ error: "Submission not found" });
    }

    submission.grade = grade;
    submission.feedback = feedback;

    await assignment.save();

    res.json({ success: true, submission });

  } catch (error) {
    return res.status(403).json({ error: "Not authorized" });
  }
});

// Delete Assignment
router.delete('/assignment/:assignmentId', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.assignmentId);
    if (!assignment) return res.status(404).json({ error: "Assignment not found" });

    const course = await Course.findById(assignment.courseId);
    if (!course || course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ error: "Not authorized" });
    }

    await assignment.deleteOne();
    res.json({ success: true, message: "Assignment deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

module.exports = router;