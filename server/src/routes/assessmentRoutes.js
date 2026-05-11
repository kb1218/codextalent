import { Router } from "express";
import { getStudentAssessments, upsertAssessment } from "../controllers/assessmentController.js";
import { authorize } from "../middleware/authorize.js";
import { protect } from "../middleware/protect.js";

const router = Router();

router.use(protect);
router.post("/", authorize("faculty", "hod"), upsertAssessment);
router.get("/student/:studentId", authorize("student", "faculty", "hod"), getStudentAssessments);

export default router;
