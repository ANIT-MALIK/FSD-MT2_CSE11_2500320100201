const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    idProofType: {
      type: String,
      required: true,
      enum: ['Aadhaar', 'Passport', 'Driving Licence'],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Customer', customerSchema);
