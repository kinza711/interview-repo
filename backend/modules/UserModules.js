import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  name: { type: String },
  position: { type: String },
  salary: { type: String },
  status: {
    type: String,
    enum: ["new", "interview", "hired", "rejected"],
  },
});

export default mongoose.model("applicants", applicationSchema);
