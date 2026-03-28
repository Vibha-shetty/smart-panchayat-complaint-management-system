const express = require("express");
const router = express.Router();

const {
  createComplaint,
  getAllComplaints,
  updateComplaintStatus
} = require("../controllers/complaintController");

/* CREATE COMPLAINT (Citizen allowed) */
router.post("/", createComplaint);

/* GET ALL COMPLAINTS (ADMIN ONLY) */
router.get("/", (req, res, next) => {

  const role = req.headers.role;   // 🔥 IMPORTANT

  if (role !== "admin") {
    return res.status(403).json({
      message: "Access denied. Admin only."
    });
  }

  next();
}, getAllComplaints);

/* UPDATE STATUS (ADMIN ONLY) */
router.put("/:id", (req, res, next) => {

  const role = req.headers.role;

  if (role !== "admin") {
    return res.status(403).json({
      message: "Only admin can update status"
    });
  }

  next();
}, updateComplaintStatus);

module.exports = router;