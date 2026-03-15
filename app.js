var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const mongoose = require('mongoose');
require('dotenv').config({ quiet: true });
const { initMongo } = require('./db/mongo');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

var app = express();
const mongoReady = initMongo();
mongoReady
  .then(() => {
    console.log('MongoDB connected');
  })
  .catch((error) => {
    console.error('MongoDB init error:', error.message);
  });

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

app.get('/api/v1/status', function (req, res, next) {
  const readyState = mongoose.connection.readyState;
  const readyMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };

  res.send({
    status: readyState === 1 ? 'ok' : 'error',
    service: 'nnptud-c3',
    database: 'mongodb',
    databaseState: readyMap[readyState] || 'unknown',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/v1', async function (req, res, next) {
  try {
    await mongoReady;
    next();
  } catch (error) {
    res.status(500).send({ message: `MongoDB is not connected: ${error.message}` });
  }
});

app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/categories', require('./routes/categories'));


// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
