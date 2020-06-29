"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const helper = require('../functions/helper');

const AdminSQL = require('../sql/src/models/long_term_care_models/admin')
const AffiliationSQL = require('../sql/src/models/long_term_care_models/affiliation')
const ResidentSQL = require('../sql/src/models/long_term_care_models/resident')
const GroupSQL = require('../sql/src/models/long_term_care_models/group')
const LinkedAccountSQL = require('../sql/src/models/long_term_care_models/linked_accounts')
const StaffSQL = require('../sql/src/models/long_term_care_models/staff')
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const EPAUSQL = require('../sql/src/models/external_paying_autonomous_user')
const ENPAUSQL = require('../sql/src/models/external_non_paying_autonomous_user')
const EPSQL = require('../sql/src/models/external_player')
const CentivizerPeopleSQL = require('../sql/src/models/centivizer_people')
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const {Joi, celebrate} =require('celebrate')
const errors_list = require('../controllers/errors')
const global = require('../controllers/globals');

async function getAllOfDB (req,res, DB){
    try{
        if(req.userData.user_type!=global.system){
            return errors_list.unauthorized(res)
        }
        const all = await DB.findAll()
        let responseBody ={
            success:true
        }
        responseBody[DB.getTableName()] = all
        return res.status(200).json(responseBody)
    }catch (error) {
        console.log(req.userData)
        console.log(error)
        return errors_list.general(res, error);
    }
}
router.get('/get-all-admins', checkAuth, async function(req,res){
    getAllOfDB(req,res,AdminSQL)
})
router.get('/get-all-staffs',checkAuth,async function(req,res){
    getAllOfDB(req,res,StaffSQL)
})
router.get('/get-all-residents',checkAuth,async function(req,res){
    getAllOfDB(req,res,ResidentSQL)
})
router.get('/get-all-affiliations',checkAuth,async function(req,res){
    getAllOfDB(req,res,AffiliationSQL)
})
router.get('/get-all-epaus',checkAuth,async function(req,res){
    getAllOfDB(req,res,EPAUSQL)
})
router.get('/get-all-enpaus',checkAuth,async function(req,res){
    getAllOfDB(req,res,ENPAUSQL)
})
router.get('/get-all-eps',checkAuth,async function(req,res){
    getAllOfDB(req,res,EPSQL)
})
router.get('/get-all-centivizer-peoples',checkAuth,async function(req,res){
    getAllOfDB(req,res,CentivizerPeopleSQL)
})
router.post('/signup', async function(req,res){
    if(req.body.superPass!==process.env.SUPER_PASSWORD){
        console.log("Fail superpassword")
        return res.status(401).send({
            success: false,
            error: 'Unauthorized'
        });
    }

    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }

    const newUser = helper.encryptUserPassword(req.body.password);
    try {
        const system = await SystemSQL.create({
            username: req.body.username,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash
        });
        return res.status(201).json({
            success: true,
            message: 'System admin crreated successfully',
            id: system.id,
            username: system.username
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})


// Routing
router.post('/login', async function(req, res) {
    login.login(req,res,SystemSQL);
})

router.post('/logout', function(req, res) {
    return res.status(200).send('Success');
})

module.exports = router;