const { MongoClient, ObjectId } = require("mongodb");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const uri = process.env.DATABASE_URL;

async function main() {
  if (!uri) {
    console.error("No DATABASE_URL in .env");
    process.exit(1);
  }

  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db("kavachx");
    console.log("🚀 Connected to MongoDB Atlas for Seed and Migration...");

    // 1. Upsert Default Organization
    const orgsCol = db.collection("Organization");
    let defaultOrg = await orgsCol.findOne({ slug: "panthar-infohub" });

    const orgData = {
      slug: "panthar-infohub",
      name: "Panthar InfoHub Pvt. Ltd.",
      tagline: "Securing Digital Frontiers",
      signeeName: "Abhay Namdev",
      signeeTitle: "Director & VP of HR",
      address: "DLF Cyber City, Tower 10B, Gurugram, Haryana - 122002",
      email: "contact@pantharinfohub.com",
      phone: "+91 98765 43210",
      website: "https://pantharinfohub.com",
      registrationNo: "CIN: U72200DL2024PTC398124",
      primaryColor: "#0f172a",
      letterheadStyle: "panther",
      logoUrl: "/panther_logo_clean.svg",
      stampUrl: "/stamp.svg",
      updatedAt: new Date(),
    };

    if (!defaultOrg) {
      const res = await orgsCol.insertOne({ ...orgData, createdAt: new Date() });
      defaultOrg = { ...orgData, _id: res.insertedId };
    } else {
      await orgsCol.updateOne({ _id: defaultOrg._id }, { $set: orgData });
    }
    console.log(`✅ Default Organization ready: ${defaultOrg.name} (${defaultOrg._id})`);

    // 2. Seed Default Authorized Users
    const defaultMembers = [
      {
        name: "Abhay Namdev",
        email: "abhay@pantharinfohub.com",
        role: "SUPER_ADMIN",
        designation: "Founder & CEO",
        password: process.env.AUTH_MEMBER_1_PASSWORD || "Panthar@2026",
        avatarInitials: "AN",
      },
      {
        name: "Pulkit Shukla",
        email: "pulkit@pantharinfohub.com",
        role: "ADMIN",
        designation: "Full Stack Lead",
        password: process.env.AUTH_MEMBER_2_PASSWORD || "Panthar@2026",
        avatarInitials: "PS",
      },
      {
        name: "Nandini Sahu",
        email: "nandini@pantharinfohub.com",
        role: "HR_ADMIN",
        designation: "HR & Operations",
        password: process.env.AUTH_MEMBER_3_PASSWORD || "Panthar@2026",
        avatarInitials: "NS",
      },
    ];

    const usersCol = db.collection("User");
    const membershipsCol = db.collection("Membership");

    for (const m of defaultMembers) {
      const passwordHash = await bcrypt.hash(m.password, 10);
      let user = await usersCol.findOne({ email: m.email.toLowerCase() });

      const userData = {
        email: m.email.toLowerCase(),
        passwordHash,
        name: m.name,
        designation: m.designation,
        avatarInitials: m.avatarInitials,
        updatedAt: new Date(),
      };

      if (!user) {
        const uRes = await usersCol.insertOne({ ...userData, createdAt: new Date() });
        user = { ...userData, _id: uRes.insertedId };
      } else {
        await usersCol.updateOne({ _id: user._id }, { $set: userData });
      }

      // Ensure Membership
      let membership = await membershipsCol.findOne({
        userId: user._id,
        organizationId: defaultOrg._id,
      });

      if (!membership) {
        await membershipsCol.insertOne({
          userId: user._id,
          organizationId: defaultOrg._id,
          role: m.role,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } else {
        await membershipsCol.updateOne(
          { _id: membership._id },
          { $set: { role: m.role, updatedAt: new Date() } }
        );
      }

      console.log(`✅ User seeded: ${user.name} <${user.email}> [${m.role}]`);
    }

    console.log("🎉 Database Seed and Migration Complete!");
  } finally {
    await client.close();
  }
}

main().catch(console.error);
