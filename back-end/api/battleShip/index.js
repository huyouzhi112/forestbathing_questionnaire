"use strict";

const express = require('express');
const router = express.Router();

router.use('/user',require('./user'))
router.use('/personal-device',require('./personalDevice'))

module.exports = router;