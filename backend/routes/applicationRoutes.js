import express from "express";
import {
  Addapplicants,
  listAllApplicants,
  upadteApplicants,
  //   deleteApplicant,
} from "../controllers/applicationController.js";

const router = express.Router();

router.post("/", Addapplicants);
router.get("/get", listAllApplicants);
router.patch("/:id/status", upadteApplicants);
//router.delete("/:id", deleteApplicant);

export default router;
