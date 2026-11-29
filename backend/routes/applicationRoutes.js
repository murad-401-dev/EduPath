const express = require("express");
const protect = require("../middleware/authMiddleware");
const {
  createApplication,
  getApplications,
  getApplication,
  deleteApplication
} = require("../controllers/applicationController");
const { addRequirement, updateRequirement, deleteRequirement } = require("../controllers/requirementController");
const { addDocument, updateDocument, deleteDocument } = require("../controllers/documentController");
const { updateDeadline, getDeadlines } = require("../controllers/deadlineController");
const { getGuidance } = require("../controllers/guidanceController");

const router = express.Router();

router.get("/", protect, getApplications);
router.post("/", protect, createApplication);
router.get("/deadlines", protect, getDeadlines);
router.get("/:applicationId", protect, getApplication);
router.delete("/:applicationId", protect, deleteApplication);

router.post("/:applicationId/requirements", protect, addRequirement);
router.put("/:applicationId/requirements/:requirementId", protect, updateRequirement);
router.delete("/:applicationId/requirements/:requirementId", protect, deleteRequirement);

router.post("/:applicationId/documents", protect, addDocument);
router.put("/:applicationId/documents/:documentId", protect, updateDocument);
router.delete("/:applicationId/documents/:documentId", protect, deleteDocument);

router.put("/:applicationId/deadline", protect, updateDeadline);
router.get("/:applicationId/guidance", protect, getGuidance);

module.exports = router;
