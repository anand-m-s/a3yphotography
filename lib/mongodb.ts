// import mongoose from "mongoose";

// let cached = (global as any).mongoose;

// if (!cached) {
//   cached = (global as any).mongoose = { conn: null, promise: null };
// }

// export async function connectDB() {
//   if (cached.conn) return cached.conn;

//   const MONGODB_URI = process.env.MONGODB_URI;


//   if (!MONGODB_URI) {
//     throw new Error("Please define MONGODB_URI in .env.local");
//   }

//   if (!cached.promise) {
//     cached.promise = mongoose.connect(MONGODB_URI, {
//       dbName: "portfolio",
//     });
//   }

//   cached.conn = await cached.promise;
//   return cached.conn;
// }





//  force DNS servers local

import { setServers } from "node:dns/promises";
if (process.env.NODE_ENV === "development") {
  setServers(["1.1.1.1", "8.8.8.8"]);
}

import mongoose from "mongoose";

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.conn) return cached.conn;

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error("Please define MONGODB_URI in .env.local");
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        dbName: "portfolio",
      });
    }

    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    // forget the failed attempt so the next request can reconnect
    cached.promise = null;
    console.error("MongoDB connection error:");
    console.error(err);
    throw err;
  }
}