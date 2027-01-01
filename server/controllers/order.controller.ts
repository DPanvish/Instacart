import { Request, Response } from 'express';
import { prisma } from '../config/prisma.js';
import { inngest } from '../inngest/index.js';
import Stripe from "stripe";

// Create order
// POST /api/orders
export const createOrder = async (req: Request, res: Response) => {
  const {items: item, shippingAddress, paymentMethod} = req.body;

  if(!item || item.length === 0){
    return res.status(400).json({ message: "No order items" });
  }

  const productIds = item.map((item: any) => item.product);
  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds }
    }
  });

  const productMap: Record<string, (typeof products)[0]> = {};
  products.forEach(product => {
    productMap[product.id] = product;
  });
  
  for(const i of item){
    if(!Number.isInteger(i.quantity) || i.quantity <= 0){
      return res.status(400).json({ message: "Invalid item quantity" });
    }

    const product = productMap[i.product];

    if(!product || (product.stock ?? 0) < i.quantity){
      return res.status(400).json({ message: "Product out of stock" });
    }
  }

  const orderItems = item.map((item: any) => {
    const dbProduct = productMap[item.product];

    if(!dbProduct){
      throw new Error(`Product with ID ${item.product} not found`);
    }

    return{
      product: dbProduct.id,
      name: dbProduct.name,
      image: dbProduct.image,
      price: dbProduct.price,
      quantity: item.quantity,
      unit: dbProduct.unit,
    }
  });

  const subtotal = orderItems.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal > 20 ? 0 : 1.99;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = Math.round((subtotal + deliveryFee + tax) * 100) / 100;

  const order = await prisma.order.create({
    data:{
      userId: req.user!.id,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      subtotal,
      deliveryFee,
      tax,
      total,
      statusHistory: [{status: "Placed", note: "Order placed", timestamp: new Date()}], 
    }
  });

  if(paymentMethod === "card"){
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string);
    const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
      .split(",")
      .map((o) => o.trim().replace(/\/+$/, ""))
      .filter(Boolean);
    const requestOrigin = req.headers.origin?.replace(/\/+$/, "");
    const origin = requestOrigin && allowedOrigins.includes(requestOrigin)
      ? requestOrigin
      : allowedOrigins[0] || "http://localhost:5173";

    const session = await stripe.checkout.sessions.create({
      success_url: `${origin}/orders?clearCart=true`,
      cancel_url: `${origin}/checkout`,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Payment Groceries"
            },
            unit_amount: Math.round(total * 100)
          },
          quantity: 1,
        },
      ],

      mode: "payment",
      metadata: {orderId: order.id}
    });

    return res.json({url: session.url});
  }

  res.json({order});

  for(const item of orderItems){
    await prisma.product.update({
      where: { id: item.product },
      data: { stock: { decrement: item.quantity } }
    })
  }

  for(const item of orderItems){
    await inngest.send({
      name: "inventory/stock.updated",
      data: {productId: item.product}
    })
  }

  await inngest.send({
    name: "order/placed",
    data: {orderId: order.id}
  })
}

// Get user orders
// GET /api/orders
export const getUserOrders = async (req: Request, res: Response) => {
  const {status} = req.query;

  const where: any ={
    userId: req.user!.id,
    NOT: [{paymentMethod: "card", isPaid: false}],
  }

  if(status && status !== "all"){
    where.status = status;
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      deliveryPartner: {
        select: {
          name: true,
          phone: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  res.json({orders});
}

// Get single order
// GET //api/orders/:id
export const getOrder = async (req: Request, res: Response) => {
  const order = await prisma.order.findFirst({
    where: {
      id: req.params.id as string,
      userId: req.user!.id
    },
    include: {
      deliveryPartner: {
        select: {
          name: true,
          phone: true,
          avatar: true,
          vehicleType: true,
        }
      }
    },
  });

  if(!order){
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({order});
}

// Update order status (admin)
// PUT /api/orders/:id/status
export const updateOrderStatus = async (req: Request, res: Response) => {
  const {status, note} = req.body;
  const order = await prisma.order.findUnique({
    where: {
      id: req.params.id as string
    }
  });

  if(!order){
    return res.status(404).json({ message: "Order not found" });
  }

  const history = (Array.isArray(order.statusHistory) ? order.statusHistory : []) as any[];
  history.push({status, note: note || `Order ${status.toLowerCase()}`, timestamp: new Date()});

  const updatedOrder = await prisma.order.update({
    where: {
      id: req.params.id as string
    },
    data: {
      status,
      statusHistory: history
    }
  });

  res.json({order: updatedOrder});
}

// Get all orders (admin)
// GET /api/orders/all
export const getAllOrders = async (req: Request, res: Response) => {
  const orders = await prisma.order.findMany({
    where: {NOT: [{paymentMethod: "card", isPaid: false}]},
    include: {
      user: {
        select: {
          name: true,
          email: true
        }
      },
      deliveryPartner: {
        select: {
          name: true,
          phone: true,
          email: true
        }
      }
    },
    orderBy: {
      createdAt: "desc"
    }
  });

  res.json({orders});
}

// Get Order Location
// GET /api/orders/:id/location
export const getOrderLocation = async (req: Request, res: Response) => {
  const order = await prisma.order.findFirst({
    where: {
      id: req.params.id as string,
      userId: req.user!.id
    },
    select: {
      liveLocation: true,
      status: true
    }
  });

  if(!order){
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({liveLocation: order.liveLocation, status: order.status});
}