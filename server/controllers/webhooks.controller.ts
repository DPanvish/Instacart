import { Request, Response } from "express";
import Stripe from "stripe";
import { prisma } from "../config/prisma.js";
import { inngest } from "../inngest/index.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;

export const stripeWebhook = async(request: Request, response: Response) => {
  if(!endpointSecret){
    console.error("⚠️ STRIPE_WEBHOOK_SECRET is not configured.");
    return response.status(500).json({ message: "Webhook secret not configured" });
  }

  let event: Stripe.Event;
  const signature = request.headers["stripe-signature"];

  try{
    event = stripe.webhooks.constructEvent(
      request.body,
      signature as string,
      endpointSecret
    );
  }catch(error: any){
    console.log("⚠️ Webhook signature verification failed.", error.message)
    return response.sendStatus(400);
  }

  switch(event.type){
    case "payment_intent.succeeded": {
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const paymentIntentId = paymentIntent.id;

      const session = await stripe.checkout.sessions.list({
        payment_intent: paymentIntentId
      });

      const orderId = session.data[0]?.metadata?.orderId;
      if(!orderId){
        break;
      }

      // Idempotent update so Stripe retries don't double-decrement stock or re-send emails
      const updated = await prisma.order.updateMany({
        where: {id: orderId, isPaid: false},
        data: {isPaid: true}
      });

      if(updated.count === 0){
        break;
      }

      const paidOrder = await prisma.order.findUnique({
        where: {id: orderId}
      });

      const orderItems = Array.isArray(paidOrder?.items) ? (paidOrder.items as any[]) : [];

      for(const item of orderItems){
        await prisma.product.update({
          where: {id: item.product},
          data: {stock: {decrement: item.quantity}}
        })
      }

      if(paidOrder){
        await inngest.send({name: "order/placed", data: {orderId}});
      }

      for(const item of orderItems){
        await inngest.send({name: "inventory/stock.updated", data: {productId: item.product}});
      }

      break;
    }

    case "payment_intent.canceled":
    case "payment_intent.payment_failed": {
      const paymentIntentFailure = event.data.object as Stripe.PaymentIntent;
      const paymentIntentFailureId = paymentIntentFailure.id;

      const sessionFailure = await stripe.checkout.sessions.list({
        payment_intent: paymentIntentFailureId
      });

      const failureOrderId = sessionFailure.data[0]?.metadata?.orderId;
      if(failureOrderId){
        await prisma.order.deleteMany({where: {id: failureOrderId, isPaid: false}});
      }
      break;
    }

    default:
      console.log(`Unhandled event type ${event.type}`);
  }

  return response.json({received: true});
}