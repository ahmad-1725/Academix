const express = require('express');
const router = express.Router();
const Course = require('../models/Course');
const ClassModel = require('../models/Class');
const { fetchUser, requireRole } = require('../middleware/fetchUser');

//--------------------------------------------------
// GET ALL COURSES
//--------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().populate('taughtBy', "name email");
    res.json(courses);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});


//--------------------------------------------------
// CREATE COURSE — GUARANTEES MATCHING classId
//--------------------------------------------------
router.post('/createCourse', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const { courseCode, title, description, classId } = req.body;

    if (!courseCode || !title || !classId) {
      return res.status(400).json({ message: "courseCode, title, and classId are required" });
    }

    const cls = await ClassModel.findById(classId);
    if (!cls) return res.status(404).json({ message: "Class not found" });

    if (cls.teacher.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to add courses to this class" });
    }

    const newCourse = new Course({
      courseCode,
      title,
      description,
      classId,
      taughtBy: req.user.id
    });

    await newCourse.save();

    // Add the course to the class
    await ClassModel.findByIdAndUpdate(classId, {
      $addToSet: { courses: newCourse._id }
    });

    res.status(201).json({ success: true, course: newCourse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});


//--------------------------------------------------
// GET SINGLE COURSE
//--------------------------------------------------
router.get('/getCourse/:id', async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('taughtBy', "name email");
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


//--------------------------------------------------
// UPDATE COURSE — MAINTAIN CONSISTENCY
//--------------------------------------------------
router.put('/updateCourse/:id', fetchUser, requireRole('teacher'), async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course Not Found." });

    if (course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your course" });
    }

    const oldClassId = course.classId.toString();
    const newClassId = req.body.classId || oldClassId;

    // If classId is being changed — sync both classes
    if (newClassId !== oldClassId) {

      const newClass = await ClassModel.findById(newClassId);
      if (!newClass) return res.status(404).json({ message: "New class not found" });

      if (newClass.teacher.toString() !== req.user.id) {
        return res.status(403).json({ message: "Not authorized for this new class" });
      }

      // Remove from old class
      await ClassModel.findByIdAndUpdate(oldClassId, {
        $pull: { courses: course._id }
      });

      // Add to new class
      await ClassModel.findByIdAndUpdate(newClassId, {
        $addToSet: { courses: course._id }
      });
    }

    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});


//--------------------------------------------------
// DELETE COURSE — REMOVE FROM CLASS AUTOMATICALLY
//--------------------------------------------------
router.delete('/deleteCourse/:id', fetchUser, async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course Not Found." });

    if (course.taughtBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not your course" });
    }

    // Remove from class before deleting
    await ClassModel.findByIdAndUpdate(course.classId, {
      $pull: { courses: course._id }
    });

    await course.deleteOne();

    res.json({ message: "Course Deleted" });

  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

module.exports = router;
