import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  get_addresses,
  add_address,
  update_address,
  set_default_address,
  delete_address,
} from "../controllers/addressController.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", get_addresses);
router.post("/", add_address);
router.patch("/:id", update_address);
router.patch("/:id/default", set_default_address);
router.delete("/:id", delete_address);

export default router;
