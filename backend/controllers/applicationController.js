import Applicant from "../modules/UserModules.js";

// ADD APPLICANT
export const Addapplicants = async (req, res) => {
  try {
    const { name, position, salary, status } = req.body;

    const newApplicant = await Applicant.create({
      name,
      position,
      salary,
      status,
    });

    res.status(201).json({
      message: "Applicant created successfully",
      applicant: newApplicant,
    });
  } catch (error) {
    console.error("Error creating applicant:", error);
    res.status(400).json({ message: error.message });
  }
};

// GET ALL APPLICANTS
export const listAllApplicants = async (req, res) => {
  try {
    const allApplicants = await Applicant.find();

    res.status(200).json({
      message: "Applicants fetched successfully",
      applicants: allApplicants,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE APPLICANT STATUS
export const upadteApplicants = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const updatedApplicant = await Applicant.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    );

    if (!updatedApplicant) {
      return res.status(404).json({
        message: "Applicant not found",
      });
    }

    res.status(200).json({
      message: "Applicant status updated successfully",
      applicant: updatedApplicant,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// DELETE APPLICANT
export const deleteApplicant = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedApplicant = await Applicant.findByIdAndDelete(id);

    if (!deletedApplicant) {
      return res.status(404).json({
        message: "Applicant not found",
      });
    }

    res.status(200).json({
      message: "Applicant deleted successfully",
      applicant: deletedApplicant,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
