const router = require("express").Router();
const courseController = require("../controllers/courseControllers");

router.get("/enrollments", courseController.getEnrollments);
router.get("/enrollments/:id/certificate", courseController.getCertificate);
router.patch("/enrollments/:id/progress", courseController.updateProgress);

router.post("/", courseController.createCourse);
router.get("/", courseController.listCourses);
router.get("/:id", courseController.getCourse);
router.post("/:id/upload-video", courseController.uploadMiddleware, courseController.uploadVideo);
router.post("/:id/enroll", courseController.enrollCourse);

module.exports = router;
