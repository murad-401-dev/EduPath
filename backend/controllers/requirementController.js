const mongoose = require("mongoose");
const { findUserApplication, sendApplication } = require("../utils/applicationUtils");

function findRequirement(application, req, res) {
  const { requirementId } = req.params;
  if (!mongoose.isValidObjectId(requirementId)) {
    res.status(400).json({ message: "Invalid requirement" });
    return null;
  }

  const requirement = application.requirements.id(requirementId);
  if (!requirement) {
    res.status(404).json({ message: "Requirement not found" });
    return null;
  }
  return requirement;
}

async function addRequirement(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const text = ((req.body || {}).text || "").trim();
    if (!text) {
      return res.status(400).json({ message: "Please write the requirement" });
    }
    if (text.length > 200) {
      return res.status(400).json({ message: "Requirement must be 200 characters or less" });
    }

    const alreadyAdded = application.requirements.some(
      (item) => item.text.toLowerCase() === text.toLowerCase()
    );
    if (alreadyAdded) {
      return res.status(400).json({ message: "This requirement is already in the list" });
    }

    application.requirements.push({ text, done: false });
    await application.save();
    await sendApplication(res, application, "Requirement added");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function updateRequirement(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const requirement = findRequirement(application, req, res);
    if (!requirement) return;

    const { done } = req.body || {};
    if (typeof done !== "boolean") {
      return res.status(400).json({ message: "Done must be true or false" });
    }

    requirement.done = done;
    await application.save();
    await sendApplication(res, application, done ? "Marked as completed" : "Marked as pending");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function deleteRequirement(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const requirement = findRequirement(application, req, res);
    if (!requirement) return;

    requirement.deleteOne();
    await application.save();
    await sendApplication(res, application, "Requirement removed");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

module.exports = { addRequirement, updateRequirement, deleteRequirement };
