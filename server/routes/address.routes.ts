import express from "express"
import { addAddress, deletedAddress, getAddresses, updateAddress } from "../controllers/address.controller.js";
import auth from "../middleware/auth.middleware.js";

const addressRouter = express.Router();

addressRouter.get("/", auth, getAddresses);
addressRouter.post("/", auth, addAddress);
addressRouter.put("/:id", auth, updateAddress);
addressRouter.delete("/:id", auth, deletedAddress);

export default addressRouter;