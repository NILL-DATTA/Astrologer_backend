
const express = require("express");
const router = express.Router();

const AstrologerController = require("../../controllers/admin/astrologer.controller");

router.post("/", AstrologerController.addAstrologer);
router.get("/", AstrologerController.getAstrologers);
router.get("/:id", AstrologerController.getAstrologerById);
router.put("/:id", AstrologerController.updateAstrologer);
router.delete("/:id", AstrologerController.deleteAstrologer);

module.exports = router;
