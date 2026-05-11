import { Router } from "express";
import { getCertificate, getMyAnalytics, getOverview, getStudentAnalytics } from "../controllers/analyticsController.js";
import { authorize } from "../middleware/authorize.js";
import { protect } from "../middleware/protect.js";

const router = Router();

router.use(protect);
router.get("/overview", authorize("faculty", "hod"), getOverview);
router.get("/me", authorize("student"), getMyAnalytics);
router.get("/student/:studentId", authorize("student", "faculty", "hod"), getStudentAnalytics);
router.get("/certificate/:studentId", authorize("student", "faculty", "hod"), getCertificate);

export default router;
