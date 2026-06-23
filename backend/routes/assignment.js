const express = require('express');
const router = express.Router();
const Assignment = require('../models/Assignment');
const { fetchUser, requireRole } = require('../middleware/fetchUser');

//List all assignments for a course
router.get('/:courseId', fetchUser, async (req, res) => {
  try {
    const assignment = await Assignment.find({ courseId: req.params.courseId });

    if (!assignment) {
      return res.status(404).json({ error: "No assignments found for this course" });
    }

    res.json(assignment);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
});

// Create Assignment
router.post('/:courseId', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const { title, dueDate, fileURL, courseCode } = req.body;

    const newAssignment = new Assignment({
      courseId: req.params.courseId,
      courseCode,
      title,
      dueDate,
      fileURL
    });
    await newAssignment.save();
    res.status(201).json({ message: "Assignment created successfully", assignment: newAssignment });
  } catch (error) {
    return res.status(500).json({ error: err.message });
  }
})
//Submit Assignment
router.post('/submit/:id', fetchUser, requireRole('student'), async (req, res) => {
  try {
    const { fileURL } = req.body;

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    //checks if assignment is already is submitted by the Student using Student's id
    const alreadySubmitted = assignment.submissions.find(
      s => s.studentId.toString() === req.user.id
    );
    if (alreadySubmitted) {
      return res.status(400).json({ error: "You have already submitted assignment" });
    }

    //else
    let newAssignment = {
      studentId: req.user.id,
      fileURL
    };

    assignment.submissions.push(newAssignment);
    await assignment.save();

    res.json({ message: "Assignment submitted successfully" });

  } catch (err) {
    return res.status(500).json({ error: error.message });
  }
});

//Grade Assignment (for teachers only)
router.post('/grade/:id', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const { studentId, grade } = req.body;

    const assignment = await Assignment.findById(req.params.id);  //find assignment by id
    if (!assignment) {
      return res.status(404).json({ error: "Assignment not found" });
    }

    //find submission of the student
    const submission = assignment.submissions.find(
      s => s.studentId.toString() === studentId
    )
    if (!submission) {
      return res.status(404).json({ error: "Student has not submitted this assignment" });
    }

    submission.grade = grade;
    res.json({ message: "Grade updated successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
})

module.exports = router;