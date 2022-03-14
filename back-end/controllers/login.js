"use strict";

const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const global = require("../controllers/globals")
// Connect to database
// const AdminDB = require('../models/user_models/admin');
// const ResearcherDB = require('../models/user_models/researcher')
// const AffiliationDB = require('../models/affiliation');
const helper = require('../functions/helper')
function capitalizeFirstLetter(string) {
    return string.charAt(0).toUpperCase() + string.slice(1);
  }
const videoStreamingController = require('./videostreaming')
exports.login = async function(req, res, DB) {
    if (!req.body.username || !req.body.password) {
        return res.status(400).json({
            success: false,
            message: 'Username/Email or Password is missing from request'
        });
    }

    try {
        let user
        if(!req.body.username.toString().includes('@')){
             user = await DB.findOne({where:{username: req.body.username}
                ,attributes:{exclude:['createdAt', 'updatedAt']}});

        }else{
            user =await DB.findOne({where:{email:req.body.username}
                ,attributes:{exclude:['createdAt', 'updatedAt']}});

        }
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User does not exist in database'
            });
        }
        if (!helper.checkPassword(user, req.body.password)) {
            return res.status(401).json({
                success: false,
                message: 'Username/Email and password do not match'
            });
        } else {
            // Setup cookie and session for this user
            let user_type = user.constructor.tableName.toLowerCase();
            if(user_type=="epaus"){
                user_type = global.EPAU
            }else if(user_type=="enpaus"){
                user_type = global.ENPAU
            }else if(user_type=="residents"){
                user_type = global.resident
            }else if(user_type=="admins"){
                user_type = global.admin
            }else if(user_type=="staffs"){
                user_type = global.staff
            }else if(user_type=="systems"){
                user_type = global.system
            }else if(user_type=="centivizerpeople"){
                user_type = global.centivizerpeople
            }else if(user_type=="cognitiveresearchers"){
                user_type = global.researcher
            }else if(user_type=="battleshipusers"){
                user_type = global.battle_ship.user
            }else if(user_type=="battleshipadmins"){
                user_type = global.battle_ship.admin
            }else if(user_type=="hamusers"){
                user_type = global.hamUser
            }else if(user_type=="braintaggerresearcherusers"){
                user_type = global.brpUser
            }
            else{
                console.log(user_type)
                throw Error("Invalid user type for login")
            }
            const EXPIRATION_TIME_TOKEN = 60*60*100
            const token = jwt.sign(
                { email: user.email, userId: user.id, user_type:user_type, first_name:user.first_name, last_name:user.last_name },
                process.env.JWT_KEY,
                { expiresIn: EXPIRATION_TIME_TOKEN }
            );
            console.log(token)
            user['salt' ] =''
            user['saltedHash'] =''


            return res.status(200).json({
                success: true,
                token: token,
                expiresInSeconds: EXPIRATION_TIME_TOKEN,
                user:user
            });
        }
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
}