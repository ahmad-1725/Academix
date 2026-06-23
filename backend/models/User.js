const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    rollNo: {
      type: String,
      required: function () {
        return this.role === "student";
      },
      unique: true,
      sparse: true // critical for allowing multiple nulls
    },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true, enum: ['admin', 'teacher', 'student'] },
    classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
module.exports = User;
