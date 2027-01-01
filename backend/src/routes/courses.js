import { Router } from "express";
import Course from "../models/Course.js";
import { protect, allowRoles } from "../middleware/auth.js";

const router = Router();

router.get("/", async (_req, res) => {
  const courses = await Course.find().populate("teacher", "name").sort({ createdAt: -1 });
  res.json(courses);
});

router.get("/mine", protect, async (req, res) => {
  const query = req.user.role === "teacher" ? { teacher: req.user._id } : { students: req.user._id };
  const courses = await Course.find(query).populate("teacher", "name");
  res.json(courses);
});

router.get("/:id", async (req, res) => {
  const course = await Course.findById(req.params.id).populate("teacher", "name");
  if (!course) return res.status(404).json({ message: "Course not found" });
  res.json(course);
});

router.post("/", protect, allowRoles("teacher", "admin"), async (req, res) => {
  const { title, description, category, level, thumbnail } = req.body;
  if (!title || !description) return res.status(400).json({ message: "Title and description are required" });
  const course = await Course.create({ title, description, category, level, thumbnail, teacher: req.user._id });
  res.status(201).json(course);
});

router.post("/:id/enroll", protect, allowRoles("student"), async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (!course.students.some(id => id.equals(req.user._id))) {
    course.students.push(req.user._id);
    await course.save();
    req.user.enrolledCourses.push(course._id);
    await req.user.save();
  }
  res.json({ message: "Successfully enrolled", courseId: course._id });
});

router.delete("/:id", protect, allowRoles("teacher", "admin"), async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: "Course not found" });
  if (req.user.role !== "admin" && !course.teacher.equals(req.user._id)) {
    return res.status(403).json({ message: "You can only delete your own courses" });
  }
  await course.deleteOne();
  res.json({ message: "Course deleted" });
});

export default router;
