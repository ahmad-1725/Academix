const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
  {
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
    },
    dueDate: {
      type: Date,
      required: true
    },
    fileURL: {
      type: String,
    },
    submissions: [
      {
        studentId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          required: true,
        },
        submittedAt: {
          type: Date,
          default: Date.now,
        },
        fileURL: {
          type: String
        },
        grade: {
          type: String,
          default: "Not Graded"
        },
        feedback: {
          type: String
        }
      }
    ]
  },
  {
    timestamps: true
  }
)

module.exports = mongoose.model("Assignment", assignmentSchema);  //create a Model using the Scheema