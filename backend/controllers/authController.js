const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name?.trim() || !email?.trim() || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({ success: false, message: 'Name, email, and a password of at least 8 characters are required.' });
    }
    const customer = await Customer.create({ name, email, password: await bcrypt.hash(password, 12), phone, role: 'customer' });
    return res.status(201).json({ success: true, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer || typeof password !== 'string' || !(await bcrypt.compare(password, customer.password))) {
      return res.status(401).json({ success: false, message: 'Email or password is incorrect.' });
    }
    const token = jwt.sign({ id: customer.id, role: customer.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
    return res.status(200).json({ success: true, token, customer: { id: customer.id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (error) { next(error); }
};
