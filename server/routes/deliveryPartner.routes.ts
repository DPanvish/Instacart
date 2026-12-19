import express from "express";
import { cancelDelivery, completeDelivery, getDeliveryDetail, getMyDeliveries, loginPartner, updateDeliveryStatus, updateLocation } from "../controllers/deliveryPartner.controller.js";

const deliveryPartnerRouter = express.Router();

deliveryPartnerRouter.post("/login", loginPartner);
deliveryPartnerRouter.get("/my-deliveries", getMyDeliveries);
deliveryPartnerRouter.get("/my-deliveries/:id", getDeliveryDetail);
deliveryPartnerRouter.put("/my-deliveries/:id/complete", completeDelivery);
deliveryPartnerRouter.put("/my-deliveries/:id/cancel", cancelDelivery);
deliveryPartnerRouter.put("/my-deliveries/:id/status", updateDeliveryStatus);
deliveryPartnerRouter.put("/my-deliveries/:id/location", updateLocation)

export default deliveryPartnerRouter;