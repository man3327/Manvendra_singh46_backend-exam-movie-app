const express = require('express');
const Joi = require('joi');
const Movie = require('../models/movie');

const router = express.Router();

const movieSchema = Joi.object({
  movieName: Joi.string().trim().required(),
  duration: Joi.number().required(),
  isAdult: Joi.boolean().required()
});

const isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.flash('error', 'You must be logged in first.');
    return res.redirect('/login');
  }
  next();
};

router.get('/', isLoggedIn, async (req, res) => {
  const movies = await Movie.find({}).sort({ createdAt: -1 });
  res.render('movies/index', { movies });
});

router.get('/new', isLoggedIn, (req, res) => {
  res.render('movies/new');
});

router.post('/', isLoggedIn, async (req, res) => {
  const normalizedBody = {
    ...req.body,
    isAdult: req.body.isAdult === 'true'
  };
  const { error } = movieSchema.validate(normalizedBody);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect('/movies/new');
  }

  const movie = new Movie(normalizedBody);
  await movie.save();
  req.flash('success', 'Movie created successfully.');
  res.redirect('/movies');
});

router.get('/:id', isLoggedIn, async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    req.flash('error', 'Movie not found.');
    return res.redirect('/movies');
  }
  res.render('movies/show', { movie });
});

router.get('/:id/edit', isLoggedIn, async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    req.flash('error', 'Movie not found.');
    return res.redirect('/movies');
  }
  res.render('movies/edit', { movie });
});

router.put('/:id', isLoggedIn, async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    req.flash('error', 'Movie not found.');
    return res.redirect('/movies');
  }

  const payload = {
    movieName: movie.movieName,
    duration: req.body.duration,
    isAdult: req.body.isAdult === 'true'
  };

  const { error } = movieSchema.validate(payload);
  if (error) {
    req.flash('error', error.details[0].message);
    return res.redirect(`/movies/${req.params.id}/edit`);
  }

  movie.duration = payload.duration;
  movie.isAdult = payload.isAdult;
  await movie.save();
  req.flash('success', 'Movie updated successfully.');
  res.redirect(`/movies/${movie._id}`);
});

router.get('/:id/delete', isLoggedIn, async (req, res) => {
  const movie = await Movie.findById(req.params.id);
  if (!movie) {
    req.flash('error', 'Movie not found.');
    return res.redirect('/movies');
  }
  res.render('movies/delete', { movie });
});

router.delete('/:id', isLoggedIn, async (req, res) => {
  const movie = await Movie.findByIdAndDelete(req.params.id);
  if (!movie) {
    req.flash('error', 'Movie not found.');
    return res.redirect('/movies');
  }
  req.flash('success', 'Movie deleted successfully.');
  res.redirect('/movies');
});

module.exports = router;
