require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDatabase = require("../config/db");
const Admin = require("../models/Admin");
const Room = require("../models/Room");
const Announcement = require("../models/Announcement");

const roomConfigurations = [
  ["101", "3 Sharing Non-AC Room", 3, 6000],
  ["102", "3 Sharing Non-AC Room", 3, 6000],
  ["107", "3 Sharing Non-AC Room", 3, 6000],
  ["201", "3 Sharing Non-AC Room", 3, 6000],
  ["202", "3 Sharing Non-AC Room", 3, 6000],
  ["207", "3 Sharing Non-AC Room", 3, 6000],
  ["301", "3 Sharing Non-AC Room", 3, 6000],
  ["302", "3 Sharing Non-AC Room", 3, 6000],
  ["307", "3 Sharing Non-AC Room", 3, 6000],
  ["401", "3 Sharing Non-AC Room", 3, 6000],
  ["402", "3 Sharing Non-AC Room", 3, 6000],
  ["407", "3 Sharing Non-AC Room", 3, 6000],
  ["103", "4 Sharing Non-AC Room", 4, 6000],
  ["106", "4 Sharing Non-AC Room", 4, 6000],
  ["203", "4 Sharing Non-AC Room", 4, 6000],
  ["204", "4 Sharing Non-AC Room", 4, 6000],
  ["205", "4 Sharing Non-AC Room", 4, 6000],
  ["206", "4 Sharing Non-AC Room", 4, 6000],
  ["304", "4 Sharing Non-AC Room", 4, 6000],
  ["305", "4 Sharing Non-AC Room", 4, 6000],
  ["306", "4 Sharing Non-AC Room", 4, 6000],
  ["403", "4 Sharing Non-AC Room", 4, 6000],
  ["404", "4 Sharing Non-AC Room", 4, 6000],
  ["405", "4 Sharing Non-AC Room", 4, 6000],
  ["406", "4 Sharing Non-AC Room", 4, 6000],
  ["508", "3 Sharing AC Room", 3, 7000],
  ["104", "4 Sharing AC Room", 4, 7000],
  ["105", "4 Sharing AC Room", 4, 7000],
  ["303", "4 Sharing AC Room", 4, 7000],
  ["509", "4 Sharing AC Room", 4, 7000],
  ["510", "4 Sharing AC Room", 4, 7000],
];

async function seed() {
  await connectDatabase();
  const username = (process.env.ADMIN_USERNAME || "admin").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!password || password.length < 8) throw new Error("Set ADMIN_PASSWORD in .env to a password with at least 8 characters.");

  await Admin.findOneAndUpdate({ username }, { username, passwordHash: await bcrypt.hash(password, 12) }, { upsert: true });
  for (const [roomNumber, roomType, capacity, monthlyFee] of roomConfigurations) {
    const room = await Room.findOne({ roomNumber });
    if (room) {
      room.roomType = roomType;
      room.capacity = capacity;
      room.monthlyFee = monthlyFee;
      await room.save();
    } else {
      await Room.create({ roomNumber, roomType, capacity, occupiedBeds: 0, availableBeds: capacity, monthlyFee });
    }
  }
  const configuredRoomNumbers = roomConfigurations.map(([roomNumber]) => roomNumber);
  await Room.deleteMany({ roomNumber: { $nin: configuredRoomNumbers }, occupiedBeds: 0 });
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.create({ title: "Admissions Open", message: "Registrations are open for the new academic year. Book your preferred room today." });
  }
  console.log("Seed complete: admin, rooms, and starter announcement are ready.");
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
