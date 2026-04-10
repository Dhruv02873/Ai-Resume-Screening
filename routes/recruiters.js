const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Job = require("../models/Job");
const Student = require("../models/Student");
const User = require("../models/User");

// Get recruiter profile
router.get("/profile", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access this profile" });
    }

    const recruiter = await User.findById(req.user.userId).select(
      "firstName lastName email role"
    );

    if (!recruiter) {
      return res.status(404).json({ message: "Recruiter not found" });
    }

    res.json(recruiter);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get dashboard data
router.get("/dashboard", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can access dashboard" });
    }

    // Get all jobs by the recruiter
    const jobs = await Job.find({ recruiterId: req.user.userId }).sort({
      postedAt: -1,
    });

    // Calculate statistics
    const totalJobs = jobs.length;
    const activeJobs = jobs.filter((job) => job.status === "active").length;

    // Get all applications from students who applied to recruiter's jobs
    const students = await Student.find({
      "applications.jobId": { $in: jobs.map((job) => job._id) },
    });

    const allApplications = [];
    for (const student of students) {
      for (const app of student.applications) {
        const job = jobs.find((j) => j._id.toString() === app.jobId.toString());
        if (job) {
          allApplications.push({
            _id: app._id,
            status: app.status,
            appliedAt: app.appliedAt,
            studentId: {
              _id: student._id,
              firstName: student.firstName,
              lastName: student.lastName,
              email: student.email,
            },
            jobId: job._id,
          });
        }
      }
    }

    const totalApplications = allApplications.length;
    const shortlistedApplications = allApplications.filter(
      (app) => app.status === "shortlisted"
    ).length;
    const pendingApplicationsCount = allApplications.filter(
      (app) => app.status === "pending"
    ).length;

    // Get recent jobs (last 5)
    const recentJobs = jobs.slice(0, 5).map((job) => ({
      _id: job._id,
      title: job.title,
      location: job.location,
      status: job.status,
      applications: allApplications.filter(
        (app) => app.jobId.toString() === job._id.toString()
      ).length,
    }));

    // Get recent applications (last 5)
    const recentApplications = allApplications
      .sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt))
      .slice(0, 5)
      .map((app) => {
        const job = jobs.find((j) => j._id.toString() === app.jobId.toString());
        return {
          _id: app._id,
          status: app.status,
          appliedAt: app.appliedAt,
          student: app.studentId,
          job: {
            _id: job._id,
            title: job.title,
          },
        };
      });

    res.json({
      totalJobs,
      activeJobs,
      totalApplications,
      shortlisted: shortlistedApplications,
      shortlistedCandidates: shortlistedApplications,
      pendingApplications: pendingApplicationsCount,
      recentJobs,
      recentApplications,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get all jobs posted by recruiter
router.get("/jobs", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can view their jobs" });
    }

    const jobs = await Job.find({ recruiterId: req.user.userId }).sort({
      postedAt: -1,
    });

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get applications for a specific job
router.get("/jobs/:jobId/applications", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can view applications" });
    }

    const job = await Job.findById(req.params.jobId).populate(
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
router.put("/jobs/:jobId/applications/:studentId", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can update application status" });
    }

    const { status } = req.body;
    if (!["pending", "shortlisted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.recruiterId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this application" });
    }

    // Update status in job applications
    const jobApplication = job.applications.find(
      (app) => app.studentId.toString() === req.params.studentId
    );

    if (!jobApplication) {
      return res.status(404).json({ message: "Application not found" });
    }

    jobApplication.status = status;
    await job.save();

    // Update status in student's applications
    const student = await Student.findById(req.params.studentId);
    if (student) {
      const studentApplication = student.applications.find(
        (app) => app.jobId.toString() === req.params.jobId
      );

      if (studentApplication) {
        studentApplication.status = status;
        await student.save();
      }
    }

    res.json({ message: "Application status updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get shortlisted candidates for a job
router.get("/jobs/:jobId/shortlisted", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can view shortlisted candidates" });
    }

    const job = await Job.findById(req.params.jobId).populate({
      path: "applications.studentId",
      match: { "applications.status": "shortlisted" },
    });

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.recruiterId.toString() !== req.user.userId) {
      return res
        .status(403)
        .json({ message: "Not authorized to view these candidates" });
    }

    const shortlistedCandidates = job.applications.filter(
      (app) => app.status === "shortlisted"
    );

    res.json(shortlistedCandidates);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Get shortlisted candidates analytics across all jobs
router.get("/shortlisted-analytics", auth, async (req, res) => {
  try {
    if (req.user.role !== "recruiter") {
      return res
        .status(403)
        .json({ message: "Only recruiters can view analytics" });
    }

    const jobs = await Job.find({ recruiterId: req.user.userId });

    // Get all students who applied to recruiter's jobs
    const students = await Student.find({
      "applications.jobId": { $in: jobs.map((job) => job._id) },
    });

    const shortlistedByJob = [];
    const skillFrequency = {};
    let totalShortlisted = 0;
    let totalApplications = 0;
    let totalMatchScore = 0;

    for (const job of jobs) {
      const jobShortlisted = [];

      for (const student of students) {
        for (const app of student.applications) {
          if (app.jobId.toString() === job._id.toString()) {
            totalApplications++;
            if (app.status === "shortlisted") {
              totalShortlisted++;
              totalMatchScore += app.matchScore || 0;

              // Count skill frequency
              (app.matchingSkills || []).forEach((skill) => {
                skillFrequency[skill] = (skillFrequency[skill] || 0) + 1;
              });

              jobShortlisted.push({
                studentId: student._id,
                firstName: student.firstName,
                lastName: student.lastName,
                email: student.email,
                phone: student.phone,
                skills: student.skills || [],
                education: student.education || [],
                experience: student.experience || [],
                matchScore: app.matchScore || 0,
                matchingSkills: app.matchingSkills || [],
                appliedAt: app.appliedAt,
              });
            }
          }
        }
      }

      if (jobShortlisted.length > 0) {
        shortlistedByJob.push({
          job: {
            _id: job._id,
            title: job.title,
            company: job.company,
            skills: job.skills || [],
          },
          candidates: jobShortlisted,
          count: jobShortlisted.length,
        });
      }
    }

    // Top skills among shortlisted candidates
    const topSkills = Object.entries(skillFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count }));

    res.json({
      totalShortlisted,
      totalApplications,
      shortlistRate:
        totalApplications > 0
          ? Math.round((totalShortlisted / totalApplications) * 100)
          : 0,
      averageMatchScore:
        totalShortlisted > 0
          ? Math.round(totalMatchScore / totalShortlisted)
          : 0,
      topSkills,
      shortlistedByJob,
    });
  } catch (error) {
    console.error("Error fetching shortlisted analytics:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
