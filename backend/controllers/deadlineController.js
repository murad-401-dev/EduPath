const Application = require("../models/Application");
const { findUserApplication, sendApplication, formatApplication, daysLeft } = require("../utils/applicationUtils");

async function updateDeadline(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const { deadline, deadlineNote } = req.body || {};
    const note = (deadlineNote || "").trim();

    if (note.length > 200) {
      return res.status(400).json({ message: "Note must be 200 characters or less" });
    }

    if (!deadline) {
      application.deadline = null;
      application.deadlineNote = note;
      await application.save();
      return sendApplication(res, application, "Deadline removed");
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline) || isNaN(new Date(deadline).getTime())) {
      return res.status(400).json({ message: "Please enter a valid date" });
    }
    if (daysLeft(deadline) < 0) {
      return res.status(400).json({ message: "Deadline cannot be in the past" });
    }

    application.deadline = new Date(deadline);
    application.deadlineNote = note;
    await application.save();
    await sendApplication(res, application, "Deadline saved");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function getDeadlines(req, res) {
  try {
    const applications = await Application.find({ user: req.userId })
      .populate("program")
      .populate("scholarship");

    const withDeadline = applications
      .filter((application) => application.deadline)
      .map(formatApplication)
      .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

    res.json({
      upcoming: withDeadline.filter((item) => item.daysLeft >= 0),
      passed: withDeadline.filter((item) => item.daysLeft < 0),
      withoutDeadline: applications.filter((application) => !application.deadline).map(formatApplication)
    });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

module.exports = { updateDeadline, getDeadlines };
