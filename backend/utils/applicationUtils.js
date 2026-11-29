const mongoose = require("mongoose");
const Application = require("../models/Application");

async function findUserApplication(req, res) {
  const { applicationId } = req.params;
  if (!mongoose.isValidObjectId(applicationId)) {
    res.status(400).json({ message: "Invalid application" });
    return null;
  }

  const application = await Application.findOne({ _id: applicationId, user: req.userId });
  if (!application) {
    res.status(404).json({ message: "Application not found" });
    return null;
  }
  return application;
}

function daysLeft(deadline) {
  if (!deadline) {
    return null;
  }
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((new Date(deadline).getTime() - today) / (24 * 60 * 60 * 1000));
}

function getProgress(application) {
  const requirementsDone = application.requirements.filter((item) => item.done).length;
  const documentsReady = application.documents.filter((item) => item.status === "Ready").length;
  const total = application.requirements.length + application.documents.length;
  const percent = total === 0 ? 0 : Math.round(((requirementsDone + documentsReady) / total) * 100);

  return {
    requirementsDone,
    requirementsTotal: application.requirements.length,
    documentsReady,
    documentsTotal: application.documents.length,
    percent
  };
}

function getItemDetails(application) {
  if (application.itemType === "program" && application.program) {
    return {
      title: application.program.name,
      subtitle: application.program.university + ", " + application.program.country,
      degree: application.program.degree,
      officialUrl: application.program.applicationUrl
    };
  }
  if (application.itemType === "scholarship" && application.scholarship) {
    return {
      title: application.scholarship.name,
      subtitle: application.scholarship.provider,
      degree: application.scholarship.degree,
      officialUrl: application.scholarship.officialUrl
    };
  }
  return { title: "Item no longer available", subtitle: "", degree: "", officialUrl: "" };
}

function formatApplication(application) {
  return {
    _id: application._id,
    itemType: application.itemType,
    ...getItemDetails(application),
    requirements: application.requirements,
    documents: application.documents,
    deadline: application.deadline,
    deadlineNote: application.deadlineNote,
    daysLeft: daysLeft(application.deadline),
    progress: getProgress(application),
    createdAt: application.createdAt
  };
}

async function sendApplication(res, application, message) {
  await application.populate(["program", "scholarship"]);
  res.json({ message, application: formatApplication(application) });
}

module.exports = { findUserApplication, daysLeft, getProgress, formatApplication, sendApplication };
