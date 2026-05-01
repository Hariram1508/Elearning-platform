const mongoose = require("mongoose");

const enrollmentSchema = new mongoose.Schema(
  {
    course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
    studentName: { type: String, required: true, trim: true },
    studentEmail: { type: String, required: true, trim: true, lowercase: true },
    paymentMethod: { type: String, required: true, trim: true },
    transactionId: { type: String, default: "" },
    amountPaid: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ["pending", "paid"], default: "paid" },
    progress: { type: Number, default: 0 },
    certificateIssued: { type: Boolean, default: false },
    certificateCode: { type: String, default: "" },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Enrollment", enrollmentSchema);
