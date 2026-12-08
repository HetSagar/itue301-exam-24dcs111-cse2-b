module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;
  const weight = Number(weightKg);
  const errors = [];
  if (typeof destinationCity !== 'string' || !destinationCity.trim()) errors.push('Destination city is required.');
  if (!Number.isFinite(weight) || weight < 0.1 || weight > 30) errors.push('Weight must be a number between 0.1 and 30 kg.');
  if (serviceType !== undefined && !['standard', 'express'].includes(serviceType)) errors.push('Service type must be standard or express.');
  if (errors.length) return res.status(400).json({ success: false, message: errors.join(' ') });
  req.body.weightKg = weight;
  next();
};
