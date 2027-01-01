import { Request, Response } from "express"
import { prisma } from "../config/prisma.js"

// GET user addresses


// GET /api/addresses
export const getAddresses = async (req: Request, res: Response) => {
  const addresses = await prisma.address.findMany({
    where: {userId: req.user!.id},
    orderBy: {createdAt: "asc"}
  });

  res.json({addresses});
}

// Add address
// POST /api/addresses
export const addAddress = async (req: Request, res: Response) => {
  const {label, address, city, state, zip, isDefault, lat, lng} = req.body;

  const trimmedLabel = typeof label === "string" ? label.trim() : "";
  const trimmedAddress = typeof address === "string" ? address.trim() : "";
  const trimmedCity = typeof city === "string" ? city.trim() : "";
  const trimmedState = typeof state === "string" ? state.trim() : "";
  const trimmedZip = typeof zip === "string" ? zip.trim() : "";

  if (!trimmedLabel || trimmedLabel.length < 2) {
    return res.status(400).json({message: "Label must be at least 2 characters."});
  }
  if (!trimmedAddress || trimmedAddress.length < 5) {
    return res.status(400).json({message: "Street address must be at least 5 characters."});
  }
  if (!trimmedCity || trimmedCity.length < 2) {
    return res.status(400).json({message: "City must be at least 2 characters."});
  }
  if (!trimmedState || trimmedState.length < 2) {
    return res.status(400).json({message: "State must be at least 2 characters."});
  }
  if (!/^[A-Za-z0-9\s-]{4,10}$/.test(trimmedZip)) {
    return res.status(400).json({message: "Valid zip/postal code is required."});
  }
  if(lat == null || lng == null || Number.isNaN(Number(lat)) || Number.isNaN(Number(lng))){
    return res.status(400).json({message: "Location coordinates are required. Please allow location access."});
  }

  const currentAddresses = await prisma.address.findMany({
    where: {userId: req.user!.id}
  })

  let makeDefault = isDefault;
  
  if(currentAddresses.length === 0){
    makeDefault = true;
  }

  if(makeDefault){
    await prisma.address.updateMany({
      where: {userId: req.user!.id},
      data: {isDefault: false}
    })
  }

  await prisma.address.create({
    data: {
      userId: req.user!.id,
      label: trimmedLabel,
      address: trimmedAddress,
      city: trimmedCity,
      state: trimmedState,
      zip: trimmedZip,
      isDefault: Boolean(makeDefault),
      lat: Number(lat),
      lng: Number(lng)
    }
  })

  const addresses = await prisma.address.findMany({
    where: {userId: req.user!.id},
    orderBy: {createdAt: "asc"}
  })

  res.status(201).json({addresses});
}

// Update address
// PUT /api/addresses/:id
export const updateAddress = async(req: Request, res: Response) => {
  const {label, address, city, state, zip, isDefault, lat, lng} = req.body;

  if(lat == null || lng == null){
    return res.status(400).json({message: "Location coordinates are required. Please allow location access"});
  }

  const existingAddress = await prisma.address.findFirst({
    where: {id: req.params.id as string, userId: req.user!.id}
  });

  if(!existingAddress){
    return res.status(404).json({message: "Address not found"});
  }

  if(isDefault){
    await prisma.address.updateMany({
      where: {userId: req.user!.id},
      data: {isDefault: false}
    })
  }

  const data: any = {};

  if(label){
    data.label = label;
  }

  if(address){
    data.address = address;
  }

  if(city){
    data.city = city;
  }

  if(state){
    data.state = state;
  }

  if(zip){
    data.zip = zip;
  }

  if(isDefault !== undefined){
    data.isDefault = isDefault;
  }

  if(lat != null){
    data.lat = Number(lat);
  }

  if(lng != null){
    data.lng = Number(lng);
  }

  try{
    await prisma.address.update({
      where: {id: existingAddress.id},
      data,
    })
  }catch{
    return res.status(404).json({message: "Address not found"});
  }

  const addresses = await prisma.address.findMany({
    where: {userId: req.user!.id},
    orderBy: {createdAt: "asc"}
  })

  res.json({addresses});
}

// Delete address
// DELETE /api/addresses/:id
export const deletedAddress = async(req: Request, res: Response) => {
  try{
    await prisma.address.deleteMany({
      where: {id: req.params.id as string, userId: req.user!.id}
    });
  }catch(err: any){
    console.log(err.message);
  }

  const addresses = await prisma.address.findMany({
    where: {userId: req.user!.id},
    orderBy: {createdAt: "asc"}
  });

  res.json({addresses});
}