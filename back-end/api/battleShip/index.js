"use strict";

const express = require('express');
const router = express.Router();

router.use('/user',require('./user'))
router.use('/personal-device',require('./personalDevice'))
router.use('/admin',require('./admin'))
router.use('/group',require('./group'))
router.use('/equipment',require('./equipment'))
router.use('/session',require('./session'))
router.use('/leader-board',require('./leaderBoard'))
router.use('/report',require('./report'))
module.exports = router;