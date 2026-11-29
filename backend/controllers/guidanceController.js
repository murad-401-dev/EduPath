const { findUserApplication } = require("../utils/applicationUtils");

function programSteps() {
  return [
    "Open the official program page and read the latest admission requirements and fees.",
    "Use the EduPath Eligibility check to compare your profile with the requirements.",
    "Prepare every document in your checklist and mark it as Ready.",
    "Create an account on the university's online application portal.",
    "Fill in the application form, upload your documents and pay the application fee if one is required.",
    "Submit before the deadline and keep the confirmation email.",
    "Check your email and the portal regularly for the university's reply."
  ];
}

function scholarshipSteps(scholarship) {
  const steps = [
    "Open the official scholarship page and read the latest eligibility rules.",
    "Use Check with AI on the Scholarships page to see what you meet and what to confirm."
  ];
  if (scholarship.howToApply) {
    steps.push("How to apply: " + scholarship.howToApply + ".");
  }
  if (scholarship.deadlineNote) {
    steps.push("Deadline: " + scholarship.deadlineNote + ".");
  }
  steps.push("Prepare every document in your checklist and mark it as Ready.");
  steps.push("Submit before the deadline and keep the confirmation email.");
  return steps;
}

async function getGuidance(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    await application.populate(["program", "scholarship"]);
    const item = application.itemType === "program" ? application.program : application.scholarship;
    if (!item) {
      return res.status(404).json({ message: "This program or scholarship is no longer available" });
    }

    res.json({
      officialUrl: application.itemType === "program" ? item.applicationUrl : item.officialUrl,
      lastVerified: item.lastVerified,
      steps: application.itemType === "program" ? programSteps() : scholarshipSteps(item),
      note: "EduPath does not send applications. You must apply on the official website."
    });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

module.exports = { getGuidance };
