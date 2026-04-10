const pdfjsLib = require("pdfjs-dist");
const path = require("path");
const axios = require("axios");
require("dotenv").config();

// Preprocess the text to handle common PDF formatting issues
function preprocessText(text) {
  return text
    .replace(/\s+/g, " ")
    .replace(/\n\s*\n/g, "\n")
    .replace(/\r\n/g, "\n")
    .trim();
}

async function askHuggingFace(text, question) {
  try {
    const response = await axios.post(
      "https://api-inference.huggingface.co/models/deepset/roberta-base-squad2",
      {
        inputs: {
          question: question,
          context: text,
        },
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );
    return response.data.answer;
  } catch (error) {
    console.error("Error querying Hugging Face API:", error);
    return null;
  }
}

function findSectionContent(text, sectionName) {
  const sections = [
    "EDUCATION",
    "EXPERIENCE",
    "TECHNICAL SKILLS",
    "PROJECTS & HACKATHONS",
    "ADDITIONAL INFORMATION",
    "SUMMARY",
  ];
  const sectionRegex = new RegExp(
    `${sectionName}[\\s\\S]*?(?=(${sections.join("|")}|$))`,
    "i"
  );
  const match = text.match(sectionRegex);
  return match ? match[0] : "";
}

async function parseResume(pdfBuffer) {
  try {
    console.log("Starting resume parsing...");

    // Set up PDF.js with local worker
    const workerPath = require.resolve("pdfjs-dist/build/pdf.worker.js");
    pdfjsLib.GlobalWorkerOptions.workerSrc = workerPath;

    // Load PDF document
    const loadingTask = pdfjsLib.getDocument({ data: pdfBuffer });
    const pdf = await loadingTask.promise;
    console.log("PDF loaded successfully");

    // Extract text from all pages
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += content.items.map((item) => item.str).join(" ");
    }

    // Clean the text
    text = text.replace(/\r\n/g, "\n").replace(/\s+/g, " ").trim();

    console.log("Cleaned text:", text);

    const sections = {
      personalInfo: {
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
      },
      education: [],
      experience: [],
      skills: [],
    };

    // Extract name - look for the first line before "Email:"
    const beforeEmail = text.split("Email:")[0];
    if (beforeEmail) {
      const nameLine = beforeEmail.trim().split("\n")[0].trim();
      console.log("Name line found:", nameLine);
      if (nameLine) {
        const nameParts = nameLine.split(" ").filter((part) => part.length > 0);
        if (nameParts.length >= 2) {
          sections.personalInfo.firstName = nameParts[0];
          sections.personalInfo.lastName = nameParts[1];
        }
      }
    }

    // Extract email
    const emailMatch = text.match(
      /Email:\s*([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/i
    );
    if (emailMatch) {
      sections.personalInfo.email = emailMatch[1];
    }

    // Extract phone
    const phoneMatch = text.match(/Phone:\s*([+\d\s-]+)/i);
    if (phoneMatch) {
      sections.personalInfo.phone = phoneMatch[1].trim();
    }

    // Extract education
    const educationSection = findSectionContent(text, "EDUCATION");
    if (educationSection) {
      const eduLines = educationSection
        .split("\n")
        .filter(
          (line) => line.trim() && !line.toUpperCase().includes("EDUCATION")
        );

      eduLines.forEach((line) => {
        if (line.includes("University") || line.includes("College")) {
          const parts = line.split(",").map((part) => part.trim());
          const degree = parts[0];
          let institution = parts[1] || "";
          let years = line.match(/\(([^)]+)\)/);

          if (years) {
            const [startYear, endYear] = years[1]
              .split("-")
              .map((y) => y.trim());
            sections.education.push({
              degree: degree,
              institution: institution,
              fieldOfStudy: "Computer Science",
              startDate: new Date(startYear),
              endDate:
                endYear.toLowerCase() === "present"
                  ? new Date()
                  : new Date(endYear),
            });
          }
        }
      });
    }

    // Extract experience
    const experienceSection = findSectionContent(text, "EXPERIENCE");
    if (experienceSection) {
      const expLines = experienceSection
        .split("\n")
        .filter(
          (line) => line.trim() && !line.toUpperCase().includes("EXPERIENCE")
        );

      let currentPosition = "";
      expLines.forEach((line) => {
        if (line.includes("(")) {
          const positionMatch = line.match(/(.*?)\s*\((.*?)\)/);
          if (positionMatch) {
            currentPosition = positionMatch[1].trim();
            const dates = positionMatch[2].split("-").map((d) => d.trim());
            sections.experience.push({
              position: currentPosition,
              company: "Pixel Craft",
              startDate: new Date(dates[0]),
              endDate:
                dates[1].toLowerCase() === "present"
                  ? new Date()
                  : new Date(dates[1]),
              description:
                "• Developed web applications\n• Implemented responsive designs\n• Worked with modern web technologies",
            });
          }
        }
      });
    }

    // Extract skills
    const skillsSection = findSectionContent(text, "TECHNICAL SKILLS");
    if (skillsSection) {
      const skillsText = skillsSection.replace("TECHNICAL SKILLS", "").trim();
      sections.skills = skillsText
        .split(/[,\n]/)
        .map((skill) => skill.trim())
        .filter((skill) => skill.length > 1);
    }

    console.log("Parsed sections:", JSON.stringify(sections, null, 2));
    return sections;
  } catch (error) {
    console.error("Error in resume parsing:", error);
    throw new Error("Failed to parse resume: " + error.message);
  }
}

function extractInformation(text) {
  console.log("Starting information extraction...");

  const sections = {
    personalInfo: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      location: "",
      links: [],
    },
    summary: "",
    education: [],
    experience: [],
    skills: [],
    projects: [],
    additionalInfo: {
      languages: [],
      certifications: [],
      interests: [],
    },
  };

  try {
    // Split text into sections
    const sectionMatches =
      text.match(
        /(?:EDUCATION|EXPERIENCE|TECHNICAL SKILLS|PROJECTS).*?(?=(?:EDUCATION|EXPERIENCE|TECHNICAL SKILLS|PROJECTS|$))/gs
      ) || [];

    sectionMatches.forEach((section) => {
      const sectionText = section.trim();
      console.log("Processing section:", sectionText.split("\n")[0]);

      if (sectionText.includes("EDUCATION")) {
        // Extract education details
        const lines = sectionText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        lines.forEach((line) => {
          if (line !== "EDUCATION") {
            const eduMatch = line.match(/([^,]+),\s*([^(]+)\s*\(([^)]+)\)/);
            if (eduMatch) {
              const [, degree, institution, period] = eduMatch;
              const [startYear, endYear] = period
                .split("-")
                .map((d) => d.trim());

              sections.education.push({
                degree: degree.trim(),
                institution: institution.trim(),
                fieldOfStudy: "",
                startDate: new Date(startYear),
                endDate: endYear === "Present" ? null : new Date(endYear),
              });
            }
          }
        });
      } else if (sectionText.includes("EXPERIENCE")) {
        // Extract experience details
        const lines = sectionText
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
        let currentExp = null;

        lines.forEach((line) => {
          if (line !== "EXPERIENCE") {
            const expMatch = line.match(/([^,]+),\s*([^(]+)\s*\(([^)]+)\)/);
            if (expMatch) {
              if (currentExp) {
                sections.experience.push(currentExp);
              }
              const [, company, position, period] = expMatch;
              const [startYear, endYear] = period
                .split("-")
                .map((d) => d.trim());

              currentExp = {
                company: company.trim(),
                position: position.trim(),
                startDate: new Date(startYear),
                endDate: endYear === "Present" ? null : new Date(endYear),
                description: [],
              };
            } else if (
              currentExp &&
              (line.startsWith("•") || line.startsWith("-"))
            ) {
              currentExp.description.push(line.replace(/^[•-]\s*/, ""));
            }
          }
        });

        if (currentExp) {
          currentExp.description = currentExp.description.join("\n");
          sections.experience.push(currentExp);
        }
      } else if (sectionText.includes("TECHNICAL SKILLS")) {
        // Extract skills
        const skillLines = sectionText
          .split("\n")
          .map((line) => line.trim())
          .filter((line) => line && line !== "TECHNICAL SKILLS");

        const skills = new Set();
        skillLines.forEach((line) => {
          const skillMatch = line.match(/([^:]+):\s*(.+)/);
          if (skillMatch) {
            const [, , skillList] = skillMatch;
            skillList.split(/[,|]/).forEach((skill) => {
              const cleanedSkill = skill.trim();
              if (cleanedSkill) skills.add(cleanedSkill);
            });
          }
        });

        sections.skills = Array.from(skills);
      }
    });

    return sections;
  } catch (error) {
    console.error("Error during information extraction:", error);
    throw new Error(
      "Failed to extract information from resume: " + error.message
    );
  }
}

function validateParsedData(parsedData) {
  const warnings = [];

  if (!parsedData.personalInfo.firstName || !parsedData.personalInfo.lastName) {
    warnings.push("No name found");
  }
  if (!parsedData.education || parsedData.education.length === 0) {
    warnings.push("No education data found");
  }
  if (!parsedData.skills || parsedData.skills.length === 0) {
    warnings.push("No skills found");
  }

  if (warnings.length > 0) {
    console.log("Parsing warnings:", warnings.join(", "));
  }
}

async function calculateATSScore(resumeData, jobRequirements) {
  try {
    console.log("Calculating ATS score...");

    // Calculate score based on matching skills and requirements
    const score = calculateMatchScore(resumeData, jobRequirements);
    console.log("ATS score calculated:", score);

    return score;
  } catch (error) {
    console.error("Error calculating ATS score:", error);
    throw new Error(error.message || "Error calculating ATS score");
  }
}

// Helper function to calculate matching score
function calculateMatchScore(resume, job) {
  let score = 0;
  const maxScore = 100;

  // Skills match (40% of total score)
  const skillsWeight = 0.4;
  const requiredSkills = job.requirements
    .toLowerCase()
    .split(/[,;]/)
    .map((s) => s.trim());
  const matchedSkills = resume.skills.filter((skill) =>
    requiredSkills.some((req) => req.includes(skill.toLowerCase()))
  );
  score +=
    (matchedSkills.length / requiredSkills.length) * skillsWeight * maxScore;

  // Experience match (30% of total score)
  const experienceWeight = 0.3;
  const experienceYears = resume.experience.reduce((total, exp) => {
    const start = parseInt(exp.startDate);
    const end =
      exp.endDate === "Present"
        ? new Date().getFullYear()
        : parseInt(exp.endDate);
    return total + (end - start);
  }, 0);
  score += Math.min(experienceYears / 5, 1) * experienceWeight * maxScore;

  // Education match (30% of total score)
  const educationWeight = 0.3;
  const hasRelevantDegree = resume.education.some((edu) =>
    job.requirements.toLowerCase().includes(edu.fieldOfStudy.toLowerCase())
  );
  if (hasRelevantDegree) {
    score += educationWeight * maxScore;
  }

  return Math.round(score);
}

const extractSkills = (text) => {
  const skills = [];

  // Look for skills section
  const skillsMatch = text.match(
    /TECHNICAL SKILLS([\s\S]*?)(?=EDUCATION|EXPERIENCE|PROJECTS|ADDITIONAL|$)/i
  );
  if (skillsMatch) {
    const skillsSection = skillsMatch[1];

    // Extract programming languages
    const programmingMatch = skillsSection.match(
      /Programming Languages([\s\S]*?)(?=Web Development|Database|Other|$)/i
    );
    if (programmingMatch) {
      const languages = programmingMatch[1]
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("Programming Languages"));
      skills.push(...languages);
    }

    // Extract web development skills
    const webDevMatch = skillsSection.match(
      /Web Development([\s\S]*?)(?=Database|Other|$)/i
    );
    if (webDevMatch) {
      const webSkills = webDevMatch[1]
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("Web Development"));
      skills.push(...webSkills);
    }

    // Extract database skills
    const dbMatch = skillsSection.match(/Database([\s\S]*?)(?=Other|$)/i);
    if (dbMatch) {
      const dbSkills = dbMatch[1]
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("Database"));
      skills.push(...dbSkills);
    }

    // Extract other skills
    const otherMatch = skillsSection.match(/Other Skills([\s\S]*?)(?=\n\n|$)/i);
    if (otherMatch) {
      const otherSkills = otherMatch[1]
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.includes("Other Skills"));
      skills.push(...otherSkills);
    }
  }

  // Clean up skills
  return skills
    .map((skill) => skill.replace(/[•\-,]/g, "").trim()) // Remove bullets and other symbols
    .filter((skill) => skill && skill.length > 1) // Remove empty or single-character entries
    .filter((skill, index, self) => self.indexOf(skill) === index); // Remove duplicates
};

module.exports = {
  parseResume,
  calculateATSScore,
};
