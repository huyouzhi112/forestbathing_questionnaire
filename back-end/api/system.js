var express = require('express');
var router = express.Router();

var crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const helper = require('../functions/helper');

// Connect to database
var SystemDB = require('../models/user_models/system');

// Routing
/**
 * Get ALL System admin's username(s)
 */
router.get('/', async function(req, res) {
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
})

router.delete('/:systemID', async function(req, res) {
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
})

router.post('/signup', async function(req,res){
    if(req.body.superPass!=='KJFDSOJFOIDSHOIHGEFONVCVOINOSOIXFDSJFDSOJ3532'){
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

    newUser = helper.encryptUserPassword(req.body.password);
    try {
        const system = await SystemDB.create({
            username: req.body.username,
            salt: newUser.salt,
            saltedHash: newUser.saltedHash
        });
        return res.status(201).json({
            success: true,
            message: 'System admin crreated successfully',
            id: system._id,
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
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is incorrect'
        });
    }

    try {
        const user = await SystemDB.findOne({username: req.body.username});
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'User not found'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                error: 'Password is incorrect'
            });
        } else {
            // Setup cookie and session for this user
            const token = jwt.sign(
                { email: user.username, userId: user._id, user_type: SystemDB.modelName },
                "secret_this_should_be_longer",
                { expiresIn: "100h" }
            );
            
            return res.status(200).json({
                success: true,
                token: token,
                expiresIn: 3600,
                userID: user._id
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
})

router.post('/logout', function(req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    return res.status(200).send('Success');
})

module.exports = router;