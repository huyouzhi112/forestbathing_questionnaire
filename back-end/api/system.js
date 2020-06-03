"use strict";

const express = require('express');
const router = express.Router();

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const helper = require('../functions/helper');

// Connect to database
const SystemDB = require('../models/user_models/system');
const SystemSQL = require('../sql/src/models/long_term_care_models/system')
const login = require('../controllers/login')
const AuthenticateValidation = require("../request-schemas/accounts/authenticate")
const {Joi, celebrate} =require('celebrate')
// const checkAuth=require('../middleware/check-auth')
// Routing
/**
 * Get ALL System admin's username(s)
 */
/* router.get('/',checkAuth, async function(req, res) {
    if (req.userData.user_type !== 'System') {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    } else {
        try {
            const systems = await  SystemDB.find().select('-_id -__v -salt -saltedHash');
            if (!systems) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch system(s)'
                });
            }
            return res.status(200).json({
                success: true,
                system_admin: systems
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
}) */

/* router.delete('/:systemID', checkAuth,async function(req, res) {
    if (req.userData.user_type !== 'System') {
        return res.status(401).json({
            success: false,
            error: 'Unauthorized'
        });
    } else {
        try {
            const system = await SystemDB.findByIdAndDelete(req.params.systemID);
            if (!system) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to delete the system admin ID: ' + req.params.systemID
                });
            }
            return res.status(200).json({
                success: true,
                message: 'Syetem admin ID: ' + req.params.systemID + ' deleted successfully'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    }
}) */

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
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    return res.status(200).send('Success');
})
/* router.put('/edit/change_password',checkAuth,celebrate({body:AuthenticateValidation.change_password}),function(req, res) {
    edit_account.change_password(req,res,SystemDB);
}) */
module.exports = router;