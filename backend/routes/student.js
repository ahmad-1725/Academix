const express = require("express");
const router = express.Router();
const User = require("../models/User");
const ClassModel = require("../models/Class");
const Course = require("../models/Course");
const Assignment = require("../models/Assignment");
const { fetchUser, requireRole } = require("../middleware/fetchUser");
const Class = require("../models/Class");

//Get all class of a student
router.get("/classes", fetchUser, requireRole("student"), async (req, res) => {
  try {
    const classes = await ClassModel.find({ students: req.user.id })
      .populate("teacher", "name email")
      .populate("students", "name rollNo")
      .populate({
        path: "courses",
        select: "title courseCode description taughtBy",
        populate: { path: "taughtBy", select: "name email" },
      });
    res.json({ success: true, classes });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

//Get all courses of a student
router.get("/courses", fetchUser, requireRole("student"), async (req, res) => {
  try {
    const classes = await ClassModel.find({ students: req.user.id });
    const classIds = classes.map((cls) => cls.id);

    const courses = await Course.find({
      classId: { $in: classIds },
    }).populate("taughtBy", "name email");

    res.json({ success: true, courses });
  } catch (error) {
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

//List all assignments of student
router.get(
  "/assignments/:courseId",
  fetchUser,
  requireRole("student"),
  async (req, res) => {
    try {
      const courseId = req.params.courseId;

      // Step 1: find course
      const course = await Course.findById(courseId);
      if (!course) return res.status(404).json({ error: "Course not found" });

      // Step 2: find class of this course
      const classData = await ClassModel.findById(course.classId);

      if (!classData) return res.status(404).json({ error: "Class not found" });

      // Step 3: verify student is in this class
      const isStudentInClass = classData.students.some(
        (id) => id.toString() === req.user.id,
      );

      if (!isStudentInClass)
        return res
          .status(403)
          .json({ error: "Not authorized for this course" });

      // Step 4: fetch assignments
      const assignments = await Assignment.find({ courseId });

      res.json({ success: true, assignments });
    } catch (error) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

// Get individual assignment
router.get(
  "/assignment/:assignmentId",
  fetchUser,
  requireRole("student"),
  async (req, res) => {
    try {
      const assignmentId = req.params.assignmentId;

      const assignment = await Assignment.findById(assignmentId);
      if (!assignment)
        return res.status(404).json({ error: "Assignment not found" });

      res.json({ success: true, assignment });
    } catch (error) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

//Submit assignment student
router.post(
  "/assignments/:assignmentId/submission",
  fetchUser,
  requireRole("student"),
  async (req, res) => {
    try {
      const assignmentId = req.params.assignmentId;
      const { fileURL } = req.body;

      // Step 1: get assignment
      const assignment = await Assignment.findById(assignmentId);
      if (!assignment)
        return res.status(404).json({ error: "Assignment not found" });

      // Step 2: get course
      const course = await Course.findById(assignment.courseId);
      if (!course) return res.status(404).json({ error: "Course not found" });

      // Step 3: get class
      const classData = await ClassModel.findById(course.classId);

      // Step 4: check student is in class
      const isStudentInClass = classData.students.some(
        (id) => id.toString() === req.user.id,
      );

      if (!isStudentInClass)
        return res.status(403).json({ error: "Not authorized to submit" });

      // Step 5: process submission
      const existingSubmission = assignment.submissions.find(
        (sub) => sub.studentId.toString() === req.user.id,
      );

      if (existingSubmission) {
        existingSubmission.fileURL = fileURL;
        existingSubmission.submittedAt = Date.now();
      } else {
        assignment.submissions.push({
          studentId: req.user.id,
          fileURL,
        });
      }

      await assignment.save();

      res.json({ success: true, assignment });
    } catch (error) {
      return res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

//View grades
router.get(
  "/assignment/:assignmentId/submission",
  fetchUser,
  requireRole("student"),
  async (req, res) => {
    try {
      const assignmentId = req.params.assignmentId;

      const assignment = await Assignment.findById(assignmentId);
      if (!assignment)
        return res.status(404).json({ error: "Assignment not found" });

      // Get course
      const course = await Course.findById(assignment.courseId);
      if (!course) return res.status(404).json({ error: "Course not found" });

      // Check student is in class
      const classData = await ClassModel.findById(course.classId);

      const isStudentInClass = classData.students.some(
        (id) => id.toString() === req.user.id,
      );

      if (!isStudentInClass)
        return res.status(403).json({ error: "Not authorized" });

      // Get submission
      const submission = assignment.submissions.find(
        (sub) => sub.studentId.toString() === req.user.id,
      );

      if (!submission)
        return res
          .status(404)
          .json({ error: "You have not submitted this assignment" });

      res.json({ success: true, submission });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal Server Error" });
    }
  },
);

module.exports = router;
