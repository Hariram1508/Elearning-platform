const path = require("path");
const multer = require("multer");
const Course = require("../models/course");
const Enrollment = require("../models/enrollment");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, "..", "uploads")),
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

exports.uploadMiddleware = upload.single("video");

exports.createCourse = async (req, res) => {
  try {
    const { title, description, category, price, instructorName } = req.body;

    const course = await Course.create({
      title,
      description,
      category,
      price: Number(price || 0),
      instructorName: instructorName || "Admin",
    });

    res.status(201).json({ msg: "Course created", course });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.listCourses = async (_req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: "Course not found" });
    res.json(course);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.uploadVideo = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ msg: "Course not found" });

    if (!req.file) {
      return res.status(400).json({ msg: "Video file is required" });
    }

    course.videoUrl = `/uploads/${req.file.filename}`;
    course.videoName = req.file.originalname;
    await course.save();

    res.json({ msg: "Video uploaded", course });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.enrollCourse = async (req, res) => {
  try {
    const { courseId, studentName, studentEmail, paymentMethod, transactionId, amountPaid } = req.body;

    const course = await Course.findById(req.params.id || courseId);
    if (!course) return res.status(404).json({ msg: "Course not found" });

    const enrollment = await Enrollment.create({
      course: course._id,
      studentName,
      studentEmail,
      paymentMethod,
      transactionId: transactionId || `TXN-${Date.now()}`,
      amountPaid: Number(amountPaid ?? course.price),
      paymentStatus: "paid",
    });

    res.status(201).json({ msg: "Enrolled successfully", enrollment, course });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const enrollment = await Enrollment.findById(req.params.id).populate("course");
    if (!enrollment) return res.status(404).json({ msg: "Enrollment not found" });

    enrollment.progress = Math.max(0, Math.min(100, Number(progress)));
    if (enrollment.progress >= 100) {
      enrollment.certificateIssued = true;
      enrollment.completedAt = new Date();
      enrollment.certificateCode = enrollment.certificateCode || `CERT-${enrollment._id.toString().slice(-6).toUpperCase()}`;
    }

    await enrollment.save();
    res.json({ msg: "Progress updated", enrollment });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getEnrollments = async (_req, res) => {
  try {
    const enrollments = await Enrollment.find().populate("course").sort({ createdAt: -1 });
    res.json(enrollments);
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};

exports.getCertificate = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.id).populate("course");
    if (!enrollment) return res.status(404).json({ msg: "Enrollment not found" });
    if (!enrollment.certificateIssued) {
      return res.status(400).json({ msg: "Certificate not ready yet" });
    }

    res.json({
      certificateCode: enrollment.certificateCode,
      studentName: enrollment.studentName,
      courseTitle: enrollment.course.title,
      completedAt: enrollment.completedAt,
      message: `This certifies that ${enrollment.studentName} has completed ${enrollment.course.title}.`,
    });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
};
