"use strict";

const express = require('express');
const router = express.Router();

router.use('/user',require('./user'))
router.use('/personal-device',require('./personalDevice'))
router.use('/admin',require('./admin'))
router.use('/group',require('./group'))

module.exports = router;