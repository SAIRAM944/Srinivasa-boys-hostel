function compactTimestamp() {
  return new Date().toISOString().replace(/\D/g, "").slice(2, 14);
}

async function studentId() {
  const Student = require("../models/Student");
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const id = String(Math.floor(1000 + Math.random() * 9000));
    if (!(await Student.exists({ studentId: id }))) return id;
  }
  throw new Error("Unable to generate a unique four-digit student ID. Please try again.");
}

function receiptNumber() {
  return `REC${compactTimestamp()}${Math.floor(100 + Math.random() * 900)}`;
}

module.exports = { studentId, receiptNumber };
