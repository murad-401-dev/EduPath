const mongoose = require("mongoose");
const { findUserApplication, sendApplication } = require("../utils/applicationUtils");

const statuses = ["Not started", "In progress", "Ready"];

function findDocument(application, req, res) {
  const { documentId } = req.params;
  if (!mongoose.isValidObjectId(documentId)) {
    res.status(400).json({ message: "Invalid document" });
    return null;
  }

  const document = application.documents.id(documentId);
  if (!document) {
    res.status(404).json({ message: "Document not found" });
    return null;
  }
  return document;
}

async function addDocument(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const name = ((req.body || {}).name || "").trim();
    if (!name) {
      return res.status(400).json({ message: "Please write the document name" });
    }
    if (name.length > 100) {
      return res.status(400).json({ message: "Document name must be 100 characters or less" });
    }

    const alreadyAdded = application.documents.some(
      (item) => item.name.toLowerCase() === name.toLowerCase()
    );
    if (alreadyAdded) {
      return res.status(400).json({ message: "This document is already in the checklist" });
    }

    application.documents.push({ name, status: "Not started" });
    await application.save();
    await sendApplication(res, application, "Document added");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function updateDocument(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const document = findDocument(application, req, res);
    if (!document) return;

    const { status } = req.body || {};
    if (!statuses.includes(status)) {
      return res.status(400).json({ message: "Status must be Not started, In progress or Ready" });
    }

    document.status = status;
    await application.save();
    await sendApplication(res, application, document.name + ": " + status);
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

async function deleteDocument(req, res) {
  try {
    const application = await findUserApplication(req, res);
    if (!application) return;

    const document = findDocument(application, req, res);
    if (!document) return;

    document.deleteOne();
    await application.save();
    await sendApplication(res, application, "Document removed");
  } catch (error) {
    res.status(500).json({ message: "Server error: " + error.message });
  }
}

module.exports = { addDocument, updateDocument, deleteDocument };
