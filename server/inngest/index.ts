import { Inngest } from "inngest";
import { prisma } from "../config/prisma.js";
import sendEmail from "../config/nodemailer.js";
import { cron } from "inngest";
import { timeStamp } from "node:console";

const LOW_STOCK_THRESHOLD = 10;

export const inngest = new Inngest({
  id: "grocery-delivery"
});

// Low Stock Alert to Admin Email
const checkLowStock = inngest.createFunction(
  {id: "check-low-stock", name: "Low Stock Alert", triggers: [{event: "inventory/stock.updated"}]},
  async ({event, step}) => {
    const {productId} = event.data;

    const  product = await step.run("fetch-product", async() => {
      return await prisma.product.findUnique({
        where: {id: productId}
      })
    });

    if(!product || product.stock === null || product.stock >= LOW_STOCK_THRESHOLD){
      return {skipped: true, stock: product?.stock};
    }

    await step.run("send-low-stock-email", async() => {
      const adminEmails = process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(",").map((e) => e.trim()) : [];

      if(adminEmails.length === 0){
        return {skipped: true, reason: "No admin emails configured"};
      }

      await sendEmail({
        to: adminEmails.join(","),
        subject: `Low Stock Alert: ${product.name}`,
        body: `
          <div style="background-color: #fbf9f5; padding: 32px 16px; font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif; color: #0e1e15;">
            <div style="max-width: 560px; margin: 0 auto; background-color: #ffffff; border: 1.5px solid #e8e3d8; border-radius: 20px; overflow: hidden; box-shadow: 0 10px 30px rgba(15, 56, 34, 0.06);">
              
              <!-- Header -->
              <div style="background: linear-gradient(135deg, #071e14 0%, #0f3822 100%); padding: 26px 28px; border-bottom: 3px solid #ef4444;">
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td>
                      <span style="font-size: 18px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">
                        Instacart<span style="color: #f97316;">.</span>
                      </span>
                    </td>
                    <td align="right">
                      <span style="display: inline-block; background-color: rgba(239, 68, 68, 0.2); border: 1px solid rgba(252, 165, 165, 0.4); color: #fecaca; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; padding: 4px 10px; border-radius: 9999px;">
                        Inventory Alert
                      </span>
                    </td>
                  </tr>
                </table>
                <h2 style="color: #ffffff; margin: 16px 0 4px; font-size: 24px; font-weight: 800; letter-spacing: -0.02em;">
                  Low Stock Alert
                </h2>
                <p style="color: rgba(255, 255, 255, 0.72); margin: 0; font-size: 13px;">
                  Action needed for an item running low in your catalog
                </p>
              </div>

              <!-- Body -->
              <div style="padding: 28px;">
                <!-- Product Card -->
                <div style="background-color: #fbf9f5; border: 1px solid #e8e3d8; border-radius: 14px; padding: 16px; margin-bottom: 20px;">
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      ${product.image ? `
                        <td width="76" valign="middle" style="padding-right: 14px;">
                          <div style="width: 68px; height: 68px; background-color: #ffffff; border: 1px solid #e8e3d8; border-radius: 12px; padding: 4px; text-align: center;">
                            <img src="${product.image}" alt="${product.name}" style="width: 100%; height: 100%; object-fit: contain; display: block;" />
                          </div>
                        </td>
                      ` : ""}
                      <td valign="middle">
                        <h3 style="margin: 0 0 6px; font-size: 17px; font-weight: 700; color: #0e1e15; line-height: 1.3;">
                          ${product.name}
                        </h3>
                        <span style="display: inline-block; background-color: #ebf7ee; border: 1px solid #bbf0cd; color: #0f3822; font-size: 12px; font-weight: 600; padding: 3px 10px; border-radius: 9999px; text-transform: capitalize;">
                          ${product.category} • ${product.unit}
                        </span>
                      </td>
                    </tr>
                  </table>
                </div>

                <!-- Stock Callout -->
                <div style="background-color: #fef2f2; border: 1.5px solid #fecaca; border-radius: 16px; padding: 22px 16px; text-align: center;">
                  <p style="margin: 0 0 6px; font-size: 11px; color: #991b1b; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;">
                    CURRENT STOCK
                  </p>
                  <p style="margin: 0; font-size: 38px; font-weight: 800; color: #dc2626; line-height: 1;">
                    ${product.stock}
                  </p>
                  <p style="margin: 6px 0 0; font-size: 13px; color: #6e7f75; font-weight: 500;">
                    units remaining
                  </p>
                </div>

                <p style="margin: 22px 0 0; font-size: 13px; color: #6e7f75; text-align: center; line-height: 1.5;">
                  Please restock this item as soon as possible.
                </p>
              </div>

              <!-- Footer -->
              <div style="background-color: #fbf9f5; border-top: 1px solid #e8e3d8; padding: 14px 28px; text-align: center;">
                <p style="margin: 0; font-size: 11px; color: #9aaba1; font-weight: 500;">
                  Instacart Admin • Automated Inventory Notification
                </p>
              </div>

            </div>
          </div>`
      })
    })

    return {alerted: true, product: product.name, stock: product.stock}
  }
)

// Monthly Offers Email (1st of every month - payday)
const sendMonthlyOffers = inngest.createFunction(
  {id: "send-monthly-offers", name: "Monthly Offers", triggers: [cron("0 10 1 * *")]},
  async ({step}) => {
    const {deals, users} = await step.run("fetch-deals-and-users", async() => {
      const products = await prisma.product.findMany({
        where: {
          stock: { gt: 0},
        },
        orderBy: { originalPrice: "desc" },
        take: 6,
      });

      const allUsers = await prisma.user.findMany({
        select: {name: true, email: true}
      });

      return {deals: products, users: allUsers};
    });

    if(users.length === 0 || deals.length === 0){
      return {skipped: true, reason: "No users or deals"};
    }

    let sentCount = 0;
    const batchSize = 10;

    for(let i = 0; i < users.length; i += batchSize){
      const batch = users.slice(i, i + batchSize);

      await step.run(`send-offers-batch-${i}`, async() => {
        for(const u of batch){
          await sendEmail({
            to: u.email,
            subject: `Fresh Picks Just For You, ${u.name}!`,
            body: `
              <div style="background-color: #fbf9f5; padding: 32px 16px; font-family: 'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif; color: #0e1e15;">
                <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1.5px solid #e8e3d8; border-radius: 24px; overflow: hidden; box-shadow: 0 12px 32px rgba(15, 56, 34, 0.06);">
                  
                  <!-- Hero Header -->
                  <div style="background: linear-gradient(135deg, #071e14 0%, #0f3822 65%, #1b5333 100%); padding: 28px 30px; border-bottom: 4px solid #f97316;">
                    <table width="100%" cellpadding="0" cellspacing="0">
                      <tr>
                        <td>
                          <span style="font-size: 20px; font-weight: 800; color: #ffffff; letter-spacing: -0.02em;">
                            Instacart<span style="color: #f97316;">.</span>
                          </span>
                        </td>
                        <td align="right">
                          <span style="display: inline-block; background-color: rgba(255, 255, 255, 0.14); border: 1px solid rgba(255, 255, 255, 0.25); color: #bbf0cd; font-size: 11px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; padding: 4px 12px; border-radius: 9999px;">
                            Monthly Picks
                          </span>
                        </td>
                      </tr>
                    </table>

                    <h2 style="color: #ffffff; margin: 18px 0 6px; font-size: 26px; font-weight: 800; letter-spacing: -0.02em; line-height: 1.2;">
                      Fresh Picks Just For You!
                    </h2>
                    <p style="color: rgba(255, 255, 255, 0.78); margin: 0; font-size: 14px; line-height: 1.5;">
                      Exclusive offers to kick off your month right
                    </p>
                  </div>

                  <!-- Body -->
                  <div style="padding: 28px;">
                    <p style="margin: 0 0 22px; font-size: 15px; color: #3c4c42; line-height: 1.5;">
                      Hi <strong style="color: #0f3822;">${u.name}</strong>, check out this month's top picks!
                    </p>

                    <table width="100%" cellpadding="0" cellspacing="0">
                      ${deals
                        .reduce((rows: any, _, i: number) => {
                          if (i % 3 === 0) {
                            rows.push(deals.slice(i, i + 3));
                          }
                          return rows;
                        }, [])
                        .map(
                          (row: any) => `
                          <tr>
                            ${row
                              .map(
                                (p: any) => `
                                <td style="width: 33.33%; padding: 6px; vertical-align: top;">
                                  <div style="background-color: #ffffff; border: 1.5px solid #e8e3d8; border-radius: 16px; overflow: hidden;">
                                    ${
                                      p.image
                                        ? `<div style="background-color: #fbf9f5; padding: 12px; text-align: center; border-bottom: 1px solid #f0ece3;">
                                             <img src="${p.image}" alt="${p.name}" style="width: 100%; height: 96px; object-fit: contain; display: block; margin: 0 auto;" />
                                           </div>`
                                        : ""
                                    }
                                    <div style="padding: 12px; text-align: left;">
                                      <p style="margin: 0 0 6px; font-size: 13px; font-weight: 700; color: #0e1e15; line-height: 1.35;">
                                        ${p.name}
                                      </p>
                                      <p style="margin: 0; font-size: 15px; font-weight: 800; color: #0f3822;">
                                        $${p.price.toFixed(2)}
                                        ${
                                          p.originalPrice > p.price
                                            ? `<span style="font-size: 11px; font-weight: 500; color: #9aaba1; text-decoration: line-through; margin-left: 4px;">$${p.originalPrice.toFixed(2)}</span>`
                                            : ""
                                        }
                                      </p>
                                    </div>
                                  </div>
                                </td>`
                              )
                              .join("")}
                          </tr>`
                        )
                        .join("")}
                    </table>

                    <!-- CTA Button -->
                    <div style="text-align: center; margin-top: 28px;">
                      <a href="${process.env.CLIENT_URL || "http://localhost:5173"}/products"
                         style="display: inline-block; background-color: #108942; color: #ffffff; padding: 14px 36px; border-radius: 14px; text-decoration: none; font-weight: 700; font-size: 14px; box-shadow: 0 4px 14px rgba(16, 137, 66, 0.3);">
                        Shop All Deals →
                      </a>
                    </div>
                  </div>

                  <!-- Footer -->
                  <div style="background-color: #fbf9f5; border-top: 1px solid #e8e3d8; padding: 16px 28px; text-align: center;">
                    <p style="margin: 0; font-size: 11px; color: #9aaba1; font-weight: 500;">
                      Instacart • 100% Farm-Fresh & Organic Groceries Delivered
                    </p>
                  </div>

                </div>
              </div>`
          })
        }
      })

      sentCount += batch.length;
    }

    return {sent: sentCount};
  }
)

// Auto-Assign Rider after 5 Minutes
const autoAssignRider = inngest.createFunction(
  {id: "auto-assign-rider", name: "Auto Assign Delivery Rider", triggers: [{event: "order/placed"}]},
  async ({event, step}) => {
    const {orderId} = event.data;

    await step.sleep("wait-5-min", "5m");

    const result = await step.run("assign-rider", async () => {
      const order = await prisma.order.findUnique({
        where: {id: orderId}
      })

      if(!order){
        return {skipped: true, reason: "order not found"};
      }

      if(order.deliveryPartnerId){
        return {skipped: true, reason: "Already assigned"};
      }

      if(["Cancelled", "Delivered"].includes(order.status as string)){
        return {skipped: true, reason: `Order is ${order.status}`};
      }

      const busyOrders = await prisma.order.findMany({
        where: {
          status: {in: ["Accepted", "Picked Up", "Out for Delivery"]},
          deliveryPartnerId: {not: null}
        },
        select: {deliveryPartnerId: true}
      })

      const busyRiderIds = busyOrders.map((o) => o.deliveryPartnerId);

      const availableRider = await prisma.deliveryPartner.findFirst({
        where: {
          isActive: true,
          id: {notIn: busyRiderIds as string[]}
        }
      });

      if(!availableRider){
        return {skipped: true, reason: "No available riders"};
      }

      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      const history = (Array.isArray(order.statusHistory) ? order.statusHistory : []) as any[];
      history.push({
        status: "Assigned",
        note: `Auto-assigned to ${availableRider.name}`,
        timeStamp: new Date()
      });

      await prisma.order.update({
        where: {id: orderId},
        data: {
          deliveryPartnerId: availableRider.id,
          deliveryOtp: otp,
          status: "Assigned",
          statusHistory: history
        }
      })

      return{
        assigned: true,
        riderId: availableRider.id,
        riferName: availableRider.name,
        orderId: orderId
      }
    })

    return result;
  }
)

export const functions = [checkLowStock, sendMonthlyOffers, autoAssignRider];