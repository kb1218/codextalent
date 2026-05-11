import { Router } from "express";
import { createFaculty, createStudent, getFaculty, getStudents, removeUser } from "../controllers/userController.js";
import { protect } from "../middleware/protect.js";
import { authorize } from "../middleware/authorize.js";

const router = Router();

router.use(protect);
router.get("/students", authorize("faculty", "hod"), getStudents);
router.get("/faculty", authorize("hod"), getFaculty);
router.post("/faculty", authorize("hod"), createFaculty);
router.post("/students", authorize("hod"), createStudent);
router.delete("/:id", authorize("hod"), removeUser);

export default router;
