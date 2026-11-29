const mongoose = require("mongoose");
const Application = require("../models/Application");
const Program = require("../models/Program");
const Scholarship = require("../models/Scholarship");
const { findUserApplication, formatApplication, sendApplication } = require("../utils/applicationUtils");

const submitStep = "Submit the application on the official website before the deadline";

function buildRequirements(itemType, item) {
  let list = [];
  if (itemType === "program") {
    list = (item.requirements || "").split(";");
  } else {
    list = item.requirements || [];
  }

  const requirements = list
    .map((text) => text.trim())
    .filter((text) => text.length > 0)
    .map((text) => ({ text: text.charAt(0).toUpperCase() + text.slice(1), done: false }));

  requirements.push({ text: submitStep, done: false });
  return requirements;
}

function defaultDocuments(degree) {
  const names = [
    "Passport",
    "Academic transcripts",
    "Bachelor's degree certificate",
    "English test score report (IELTS or TOEFL)",
    "CV / Resume",
    "Statement of Purpose",
    "Recommendation letters"
  ];
  if (degree === "PhD" || degree === "Any") {
    names.push("Research proposal");
  }
  return names.map((name) => ({ name, status: "Not started" }));
}

async function createApplication(req, res) {
  try {
    const { itemType, itemId } = req.body || {};

    if (itemType !== "program" && itemType !== "scholarship") {
      return res.status(400).json({ message: "Item type must be program or scholarship" });
    }
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({ message: "Invalid item" });
    }

    const item = itemType === "program"
      ? await Program.findById(itemId)
      : await Scholarship.findById(itemId);
    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    const existing = await Application.findOne({ user: req.userId, [itemType]: itemId });
    if (existing) {
      return res.status(400).json({
        message: "You already started an application for this",
        applicationId: existing._id
      });
    }

    const application = await Application.create({
      user: req.userId,
      itemType,
      [itemType]: itemId,
      requirements: buildRequirements(itemType, item),
      documents: defaultDocuments(item.degree),
      deadlineNote: itemType === "scholarship" ? item.deadlineNote || "" : ""
    });

    res.status(201).json({ message: "Application started", applicationId: application._id });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function getApplications(req, res) {
  try {
    const applications = await Application.find({ user: req.userId })
      .populate("program")
      .populate("scholarship")
      .sort({ createdAt: -1 });

    res.json(applications.map(formatApplication));
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function getApplication(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    await sendApplication(res, application, "");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function deleteApplication(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    await application.deleteOne();
    res.json({ message: "Application deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

module.exports = { createApplication, getApplications, getApplication, deleteApplication };
