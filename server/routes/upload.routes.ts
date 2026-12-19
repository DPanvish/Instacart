import express from "express";
import auth from "../middleware/auth.middleware.js";
import multer from "multer"
import cloudinary from "../config/cloudinary.js";

const uploadRouter = express.Router();

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

uploadRouter.post("/", auth, upload.single("image"), async (req, res) => {
  try{
    if(!req.file){
      return res.status(400).json({ message: "No image file provided" });
    }

    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const dataURI = `data:${req.file.mimetype};base64,${b64}`;

    const result = await cloudinary.uploader.upload(dataURI, {
      folder: "instacart",
      resource_type: "auto",
    });

    return res.json({ url: result.secure_url });
  }catch(error: any){
    console.error(error);
    return res.status(500).json({ message: error.message || "Internal Server Error"  });
  }
});

export default uploadRouter;