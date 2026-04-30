const express = require('express');
const passport = require('passport');
const Joi = require('joi');
const User = require('../models/user');

const router = express.Router();

const registerSchema = Joi.object({
  name: Joi.string().trim().required(),
  username: Joi.string().trim().required(),
  password: Joi.string().min(6).required(),
  gender: Joi.string().valid('Male', 'Female', 'Other').required(),
  ticketNumber: Joi.number().required(),
  row: Joi.string().trim().required()
});

router.get('/register', (req, res) => {
  res.render('auth/register');
});

router.post('/register', async (req, res) => {
  try {
    const { error } = registerSchema.validate(req.body);
    if (error) {
      req.flash('error', error.details[0].message);
      return res.redirect('/register');
    }

    const { name, username, password, gender, ticketNumber, row } = req.body;
    const user = new User({ name, username, gender, ticketNumber, row });
    const registeredUser = await User.register(user, password);

    req.login(registeredUser, (err) => {
      if (err) {
        req.flash('error', 'Registration completed but login failed.');
        return res.redirect('/login');
      }
      req.flash('success', 'Welcome! Registration successful.');
      res.redirect('/movies');
    });
  } catch (err) {
    req.flash('error', err.message);
    res.redirect('/register');
  }
});

router.get('/login', (req, res) => {
  res.render('auth/login');
});

router.post('/login', passport.authenticate('local', {
  failureFlash: true,
  failureRedirect: '/login'
}), (req, res) => {
  req.flash('success', 'Welcome back!');
  res.redirect('/movies');
});

router.post('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash('success', 'Logged out successfully.');
    res.redirect('/login');
  });
});

module.exports = router;
