const mongoose = require("mongoose");

const requirementSchema = new mongoose.Schema({
  text: { type: String, required: true },
  done: { type: Boolean, default: false }
});

const documentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: {
    type: String,
    enum: ["Not started", "In progress", "Ready"],
    default: "Not started"
  }
});

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    itemType: { type: String, enum: ["program", "scholarship"], required: true },
    program: { type: mongoose.Schema.Types.ObjectId, ref: "Program" },
    scholarship: { type: mongoose.Schema.Types.ObjectId, ref: "Scholarship" },
    requirements: [requirementSchema],
    documents: [documentSchema],
    deadline: { type: Date, default: null },
    deadlineNote: { type: String, default: "" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
