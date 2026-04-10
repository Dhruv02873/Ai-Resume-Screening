const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  firstName: {
    type: String,
    default: "",
  },
  lastName: {
    type: String,
    default: "",
  },
  email: {
    type: String,
    default: "",
  },
  phone: {
    type: String,
    default: "",
  },
  resumeUrl: {
    type: String,
    default: null,
  },
  education: [
    {
      institution: {
        type: String,
        required: true,
      },
      degree: {
        type: String,
        required: true,
      },
      fieldOfStudy: String,
      startDate: Date,
      endDate: Date,
      gpa: Number,
    },
  ],
  experience: [
    {
      company: {
        type: String,
        required: true,
      },
      position: {
        type: String,
        required: true,
      },
      startDate: Date,
      endDate: Date,
      description: String,
      location: String,
    },
  ],
  skills: {
    type: [String],
    default: [],
  },
  projects: [
    {
      title: {
        type: String,
        required: true,
      },
      description: String,
      technologies: [String],
      startDate: Date,
      endDate: Date,
    },
  ],
  contact: {
    phone: String,
    linkedin: String,
    github: String,
    portfolio: String,
  },
  atsScore: {
    type: Number,
    default: 0,
  },
  applications: [
    {
      jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Job",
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

// Add a method to update profile with resume data
studentSchema.methods.updateFromResume = async function (resumeData) {
  try {
    console.log("Updating student profile with resume data:", resumeData);

    // Update personal information
    if (resumeData.personalInfo) {
      this.firstName = resumeData.personalInfo.firstName;
      this.lastName = resumeData.personalInfo.lastName;
      this.email = resumeData.personalInfo.email;
      this.phone = resumeData.personalInfo.phone;
    }

    // Update education
    if (resumeData.education && resumeData.education.length > 0) {
      this.education = resumeData.education;
    }

    // Update experience
    if (resumeData.experience && resumeData.experience.length > 0) {
      this.experience = resumeData.experience;
    }

    // Update skills
    if (resumeData.skills && resumeData.skills.length > 0) {
      this.skills = resumeData.skills;
    }

    // Save the changes
    const savedStudent = await this.save();
    console.log("Updated student profile:", savedStudent);
    return savedStudent;
  } catch (error) {
    console.error("Error updating student profile:", error);
    throw error;
  }
};

module.exports = mongoose.model("Student", studentSchema);
