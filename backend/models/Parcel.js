const mongoose = require('mongoose');

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'], required: true },
  timestamp: { type: Date, required: true, default: Date.now }
}, { _id: false });

const parcelSchema = new mongoose.Schema({
  trackingId: { type: String, required: true, unique: true },
  customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: true },
  originHubId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hub', required: true },
  destinationCity: { type: String, required: true, trim: true },
  weightKg: { type: Number, required: true, min: 0.1, max: 30 },
  serviceType: { type: String, enum: ['standard', 'express'], default: 'standard' },
  charge: { type: Number, min: 0, required: true },
  status: { type: String, enum: ['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'], default: 'booked' },
  statusHistory: { type: [statusHistorySchema], default: [] }
}, { timestamps: true });

parcelSchema.index({ customerId: 1, createdAt: -1 });

module.exports = mongoose.model('Parcel', parcelSchema);
