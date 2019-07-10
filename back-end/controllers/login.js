

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');

// Connect to database
// const AdminDB = require('../models/user_models/admin');
// const ResearcherDB = require('../models/user_models/researcher')
// const AffiliationDB = require('../models/affiliation');
const helper = require('../functions/helper')
exports.login = async function(req, res, DB) {
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            error: 'Username or Password is missing from request'
        });
    }

    try {
        const user = await DB.findOne({username: req.body.username});
        console.log(DB.modelName)
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Username and password do not match'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                error: 'Username and password do not match'
            });
        } else {
            // Setup cookie and session for this user
            const token = jwt.sign(
                { email: user.username, userId: user._id, user_type: DB.modelName },
                process.env.JWT_KEY,
                { expiresIn: "100h" }
            );
            
            return res.status(200).json({
                success: true,
                token: token,
                expiresIn: 60*60*100,
                userID: user._id
            });
        }
    } catch (error) {
        return res.status(500).json({
            success: false,
            error: error.message
        });
    }
}