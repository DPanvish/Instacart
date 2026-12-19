import { Inngest } from "inngest";
import { prisma } from "../config/prisma.js";

const LOW_STOCK_THRESHOLD = 10;

export const inngest = new Inngest({
  id: "grocery-delivery"
});


export const functions = [];