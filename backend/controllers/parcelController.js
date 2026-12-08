const crypto = require('crypto');
const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');

function statusHistoryFor(parcel) {
  if (parcel.statusHistory?.length) return parcel.statusHistory;
  const history = parcel.createdAt ? [{ status: 'booked', timestamp: parcel.createdAt }] : [];
  if (parcel.status && parcel.status !== 'booked') {
    history.push({ status: parcel.status, timestamp: parcel.updatedAt || parcel.createdAt || new Date() });
  }
  return history;
}

function parcelWithHistory(parcel) {
  const result = parcel.toObject();
  result.statusHistory = statusHistoryFor(result);
  return result;
}

exports.create = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: 'Choose an operational origin hub.' });
    const serviceType = req.body.serviceType || 'standard';
    const charge = Math.round((50 + 20 * req.body.weightKg) * (serviceType === 'express' ? 1.5 : 1));
    const trackingId = `SP${Date.now()}${crypto.randomInt(1000, 10000)}`;
    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId: hub.id,
      destinationCity: req.body.destinationCity.trim(), weightKg: req.body.weightKg,
      serviceType, charge, statusHistory: [{ status: 'booked' }]
    });
    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', { trackingId, destinationCity: parcel.destinationCity, customerEmail: customer?.email || 'unknown' });
    return res.status(201).json({ success: true, parcel });
  } catch (error) { next(error); }
};

exports.listMine = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 }).populate('originHubId', 'name city');
    return res.json({ success: true, parcels: parcels.map(parcelWithHistory) });
  } catch (error) { next(error); }
};

exports.listForAgents = async (req, res, next) => {
  try {
    const parcels = await Parcel.find().sort({ createdAt: -1 }).limit(100)
      .populate('originHubId', 'name city');
    return res.json({ success: true, parcels: parcels.map(parcelWithHistory) });
  } catch (error) { next(error); }
};

exports.cancel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    if (String(parcel.customerId) !== req.user.id) return res.status(403).json({ success: false, message: 'You can only cancel your own parcels.' });
    if (parcel.status !== 'booked') return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled.' });
    parcel.statusHistory = statusHistoryFor(parcel.toObject());
    parcel.status = 'cancelled';
    parcel.statusHistory.push({ status: 'cancelled' });
    await parcel.save();
    return res.json({ success: true, parcel: parcelWithHistory(parcel) });
  } catch (error) { next(error); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found.' });
    const flow = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];
    const currentIndex = flow.indexOf(parcel.status);
    const newIndex = flow.indexOf(req.body.status);
    if (newIndex !== currentIndex + 1) return res.status(400).json({ success: false, message: 'Parcel status must advance exactly one step.' });
    parcel.statusHistory = statusHistoryFor(parcel.toObject());
    parcel.status = flow[newIndex];
    parcel.statusHistory.push({ status: flow[newIndex] });
    await parcel.save();
    await parcel.populate('originHubId', 'name city');
    return res.json({ success: true, parcel: parcelWithHistory(parcel) });
  } catch (error) { next(error); }
};
