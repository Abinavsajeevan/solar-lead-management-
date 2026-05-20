const express = require('express');
const router = express.Router();

const { createLead, getLeads, getLeadById, updateLead, updateLeadStatus, deleteLead, getDashboardStats } = require("../controllers/leadController");

router.post("/", createLead);

router.get("/", getLeads);

router.get("/dashboard/stats", getDashboardStats);

router.get("/:id", getLeadById);

router.put("/:id", updateLead);

router.patch("/:id/status", updateLeadStatus);

router.delete("/:id", deleteLead);

module.exports = router;