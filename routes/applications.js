const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const Student = require("../models/Student");
const auth = require("../middleware/auth");

// Get all applications for recruiter
router.get("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    // Find all students who have applied to recruiter's jobs
    const students = await Student.find({
      "applications.jobId": {
        $in: await Job.find({ recruiterId: req.user.userId }).distinct("_id"),
      },
    }).populate("applications.jobId");

    // Collect all applications
    const applications = [];
    for (const student of students) {
      for (const app of student.applications) {
        const job = await Job.findById(app.jobId);
        if (job && job.recruiterId.toString() === req.user.userId.toString()) {
          applications.push({
            _id: app._id,
            status: app.status,
            appliedAt: app.appliedAt,
            matchScore: app.matchScore || 0,
            matchingSkills: app.matchingSkills || [],
            resumeUrl: student.resumeUrl,
            student: {
              _id: student._id,
              firstName: student.firstName,
              lastName: student.lastName,
              email: student.email,
              phone: student.phone,
              education: student.education || [],
              experience: student.experience || [],
              skills: student.skills || [],
            },
            job: {
              _id: job._id,
              title: job.title,
              company: job.company,
            },
          });
        }
      }
    }
    res.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get applications for a specific job
router.get("/job/:jobId", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    const job = await Job.findOne({
      _id: req.params.jobId,
      recruiterId: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Find all students who applied to this job
    const students = await Student.find({
      "applications.jobId": req.params.jobId,
    });

    const applications = [];
    for (const student of students) {
      const application = student.applications.find(
        (app) => app.jobId.toString() === req.params.jobId
      );
      if (application) {
        applications.push({
          _id: application._id,
          status: application.status,
          appliedAt: application.appliedAt,
          matchScore: application.matchScore || 0,
          matchingSkills: application.matchingSkills || [],
          resumeUrl: student.resumeUrl,
          student: {
            _id: student._id,
            firstName: student.firstName,
            lastName: student.lastName,
            email: student.email,
            phone: student.phone,
          },
          job: {
            _id: job._id,
            title: job.title,
            company: job.company,
          },
        });
      }
    }


    res.json(applications);
  } catch (error) {
    console.error("Error fetching job applications:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get application by ID
router.get("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    // Find the student with this application
    const student = await Student.findOne({
      "applications._id": req.params.id,
    });

    if (!student) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Find the application
    const application = student.applications.id(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Verify the job belongs to the recruiter
    const job = await Job.findOne({
      _id: application.jobId,
      recruiterId: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Format and return the response
    const response = {
      _id: application._id,
      status: application.status,
      appliedAt: application.appliedAt,
      matchScore: application.matchScore || 0,
      matchingSkills: application.matchingSkills || [],
      resumeUrl: student.resumeUrl,
      student: {
        _id: student._id,
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone,
        education: student.education || [],
        experience: student.experience || [],
        skills: student.skills || [],
      },
      job: {
        _id: job._id,
        title: job.title,
        company: job.company,
      },
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching application:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update application status
router.put("/:id/status", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    const { status, jobId } = req.body;

    // Verify the job belongs to the recruiter
    const job = await Job.findOne({
      _id: jobId,
      recruiterId: req.user.userId,
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Find the student with this application
    const student = await Student.findOne({
      "applications._id": req.params.id,
    });

    if (!student) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Find and update the application
    const application = student.applications.id(req.params.id);
    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    await student.save();

    res.json({ message: "Application status updated successfully" });
  } catch (error) {
    console.error("Error updating application status:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
