const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const Student = require("../models/Student");
const auth = require("../middleware/auth");

// Get all jobs posted by the recruiter
router.get("/recruiter", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    const jobs = await Job.find({ recruiterId: req.user.userId });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get all applications for recruiter's jobs
router.get("/applications", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this" });
    }

    // Find all jobs posted by the recruiter
    const jobs = await Job.find({ recruiterId: req.user.userId });

    // Get all applications from students
    const students = await Student.find({
      "applications.jobId": { $in: jobs.map((job) => job._id) },
    });

    const applications = [];
    for (const student of students) {
      for (const app of student.applications) {
        const job = jobs.find((j) => j._id.toString() === app.jobId.toString());
        if (job) {
          applications.push({
            _id: app._id,
            status: app.status,
            appliedAt: app.appliedAt,
            matchScore: app.matchScore || 0,
            student: {
              _id: student._id,
              firstName: student.firstName,
              lastName: student.lastName,
              email: student.email,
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

// Post a new job
router.post("/", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({ message: "Only recruiters can post jobs" });
    }

    const job = new Job({
      ...req.body,
      recruiterId: req.user.userId,
    });

    await job.save();
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get all jobs
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find({ status: "active" })
      .populate("recruiterId", "firstName lastName email")
      .sort({ postedAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get job by ID
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "recruiterId",
      "firstName lastName email"
    );
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update job
router.put("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can update jobs" });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.recruiterId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this job" });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Delete job
router.delete("/:id", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can delete jobs" });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.recruiterId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to delete this job" });
    }

    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get applications for a job
router.get("/:id/applications", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can view applications" });
    }

    const job = await Job.findById(req.params.id).populate(
      "applications.studentId"
    );

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.recruiterId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to view these applications" });
    }

    res.json(job.applications);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update application status
router.put("/:jobId/applications/:applicationId", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can update applications" });
    }

    const { jobId, applicationId } = req.params;
    const { status } = req.body;

    // Update application in job
    const job = await Job.findOneAndUpdate(
      {
        _id: jobId,
        recruiterId: req.user.userId,
        "applications._id": applicationId,
      },
      {
        $set: { "applications.$.status": status },
      },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ message: "Job or application not found" });
    }

    // Find the student and update their application status
    const application = job.applications.find(
      (app) => app._id.toString() === applicationId
    );
    await Student.updateOne(
      {
        _id: application.studentId,
        "applications.jobId": jobId,
      },
      {
        $set: { "applications.$.status": status },
      }
    );

    res.json({ message: "Application status updated successfully" });
  } catch (error) {
    console.error("Error updating application:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
