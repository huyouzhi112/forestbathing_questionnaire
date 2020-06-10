"use strict";

const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

//connections to database
const AffiliationDB = require('../models/affiliation');
const StaffDB = require('../models/user_models/staff');
const AdminSQL = require('../sql/src/models/long_term_care_models/admin');
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation');
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident');
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user');
const StaffSQL = require('../sql/src/models/long_term_care_models/staff');
const helper = require('../functions/helper');
const { Joi, celebrate } = require('celebrate');
const errors_list = require('../controllers/errors');

//routes
router.route('/')

router.route('/test').post(
    async function(req,res){
        return res.status(201).json({
            message: 'Hello World'
        })
    }
)

module.exports = router;