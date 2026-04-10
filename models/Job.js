const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  requirements: [String],
  responsibilities: [String],
  location: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ["full-time", "part-time", "internship", "contract"],
    required: true,
  },
  salary: {
    min: Number,
    max: Number,
    currency: String,
  },
  skills: [String],
  experience: {
    min: Number,
    max: Number,
  },
  postedAt: {
    type: Date,
    default: Date.now,
  },
  deadline: Date,
  status: {
    type: String,
    enum: ["active", "closed"],
    default: "active",
  },
  applications: [
    {
      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student",
      },
      status: {
        type: String,
        enum: ["pending", "shortlisted", "rejected"],
        default: "pending",
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
      matchScore: {
        type: Number,
        default: 0,
      },
      matchingSkills: {
        type: [String],
        default: [],
      },
    },
  ],
});

module.exports = mongoose.model("Job", jobSchema);
