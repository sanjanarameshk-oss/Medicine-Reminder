
const express = require("express");
const Medicine = require("../models/Medicine");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Validate date format
const validDate = (date) => {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !isNaN(new Date(date + "T00:00:00.000Z").getTime()) &&
    new Date(date + "T00:00:00.000Z").toISOString().slice(0, 10) === date;
};

// Validate medicine details
const validateMedicine = (data) => {
  const { medicineName, dosage, date, time } = data;

  if (
    typeof medicineName !== "string" ||
    !medicineName.trim() ||
    typeof dosage !== "string" ||
    !dosage.trim() ||
    !validDate(date) ||
    !/^([01]\d|2[0-3]):([0-5]\d)$/.test(time || "")
  ) {
    return false;
  }

  return true;
};

// All routes below require login
router.use(authMiddleware);

// ADD MEDICINE
router.post("/", async (req, res) => {
  try {
    const {
      medicineName,
      dosage,
      date,
      time,
      notes
    } = req.body;

    if (!validateMedicine(req.body)) {
      return res.status(400).json({
        message: "Enter valid medicine details"
      });
    }

    const medicine = await Medicine.create({
      medicineName: medicineName.trim(),
      dosage: dosage.trim(),
      date: new Date(date + "T00:00:00.000Z"),
      time,
      notes: notes || "",
      user: req.user.id
    });

    res.status(201).json({
      message: "Medicine added successfully",
      medicine
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add medicine",
      error: error.message
    });
  }
});

// GET ALL MEDICINES OF LOGGED-IN USER
router.get("/", async (req, res) => {
  try {
    const medicines = await Medicine.find({
      user: req.user.id
    }).sort({ date: 1, time: 1 });

    res.json(medicines);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch medicines"
    });
  }
});

// UPDATE MEDICINE
router.put("/:id", async (req, res) => {
  try {
    const {
      medicineName,
      dosage,
      date,
      time,
      notes,
      status
    } = req.body;

    const updateData = {};

    if (medicineName !== undefined) {
      if (typeof medicineName !== "string" || !medicineName.trim()) {
        return res.status(400).json({
          message: "Medicine name is required"
        });
      }
      updateData.medicineName = medicineName.trim();
    }

    if (dosage !== undefined) {
      if (typeof dosage !== "string" || !dosage.trim()) {
        return res.status(400).json({
          message: "Dosage is required"
        });
      }
      updateData.dosage = dosage.trim();
    }

    if (date !== undefined) {
      if (!validDate(date)) {
        return res.status(400).json({
          message: "Invalid date"
        });
      }
      updateData.date = new Date(date + "T00:00:00.000Z");
    }

    if (time !== undefined) {
      if (!/^([01]\d|2[0-3]):([0-5]\d)$/.test(time)) {
        return res.status(400).json({
          message: "Invalid time"
        });
      }
      updateData.time = time;
    }

    if (notes !== undefined) {
      updateData.notes = notes;
    }

    if (status !== undefined) {
      if (!["Pending", "Taken"].includes(status)) {
        return res.status(400).json({
          message: "Invalid status"
        });
      }
      updateData.status = status;
    }

    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.user.id
      },
      updateData,
      {
        new: true,
        runValidators: true
      }
    );

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json({
      message: "Medicine updated successfully",
      medicine
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update medicine",
      error: error.message
    });
  }
});

// DELETE MEDICINE
router.delete("/:id", async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!medicine) {
      return res.status(404).json({
        message: "Medicine not found"
      });
    }

    res.json({
      message: "Medicine deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete medicine"
    });
  }
});

module.exports = router;
