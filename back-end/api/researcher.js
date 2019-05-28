const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const jwt = require("jsonwebtoken");

// Connect to database
const ResearcherDB = require('../models/user_models.js/researcher');
const checkAuth = require('../middleware/check-auth')
function deleteSaltAndHash(user){
    user.salt = '';
    user.saltedHash = '';
    return user;
}
// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};
// Encrypt a new user's password
function encryptUserPassword(username, password) {
    user = {};
    if (password) {
        var salt = crypto.randomBytes(16).toString('base64');
        var hash = crypto.createHmac('sha512', salt);
        hash.update(password);
        user.salt = salt;
        user.saltedHash = hash.digest('base64');
    } else {
        user.salt = null;
        user.saltedHash = null;
    }
    user.username = username;

    return user;
};
// Routing
router.route('/') 
    //Get all users in database, non detailed
    .get(checkAuth,function(req, res) {
        // Check authorzation
        if (req.userData.user_type === 'System'){
            ResearcherDB.find({}, function(err, users) {
                if (err) {
                    return res.status(500).send(err);
                }
                users.forEach(function(user){
                   user = deleteSaltAndHash(user);
                })
                return res.status(200).send(users);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    

// Have to check for GET method
router.route('/:researcherID')
    .get(checkAuth,function(req, res) {
        // Check authorization
        if(req.userData.user_type==='System' ){
            ResearcherDB.findOne({_id: req.params.researcherID}, function(err, user) {
                if (err) {
                    console.log(err);
                    return res.status(404).send('ResidentID: ' + req.params.researcherID + ' is not found.');
                }
                if(!user){
                    return res.status(404).send('Unable to find userID: ' + req.params.researcherID);
                }
                user=deleteSaltAndHash(user);
                return res.status(200).send(user);
            })
        }else if(req.userData.user_type==='Researcher' && req.userData.userID==req.params.researcherID){
        //Verify if user is getting himself
        ResearcherDB.findOne({_id: req.params.researcherID}, function(err, user) {
            if (err) {
                console.log(err);
                return res.status(404).send('ResidentID: ' + req.params.researcherID + ' is not found.');
            }
            if(!user){
                return res.status(404).send('Unable to find userID: ' + req.params.researcherID);
            }
            user=deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
        }else{
            return res.status(401).send('Unauthorized');
        }
    })
    .put(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            ResearcherDB.findOneAndUpdate({ _id: req.params.researcherID}, req.body, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send('Unable to find userID:' + req.params.user_id);
                }else{
                    return res.status(200).send(user._id + ' successfully updated.');
                }
            })
        }else if (req.userData.user_type === 'Researcher' && req.userData.userID == req.params.researcherID) {
            //Verify if the user is changing himself
            ResearcherDB.findOneAndUpdate({ _id: req.params.researcherID}, req.body, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send('Unable to find userID:' + req.params.user_id);
                }else{
                    return res.status(200).send(user._id + ' successfully updated.');
                }
            })
        }else {
            return res.status(401).send('Unauthorized');
        }
    })
    .delete(checkAuth,function(req, res) {
        if (req.userData.user_type === 'System'){
            // Remove user
            ResearcherDB.findOneAndRemove({ _id: req.params.researcherID}, function (err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!user){
                    return res.status(404).send("Unable to delete userID: "+ req.params.researcherID);
                }
                return res.status(200).send(user._id + " was deleted");
            })


        } else {
            return res.status(401).send('Unauthorized');
        }
    })


router.post('/signup', checkAuth,function(req, res) {
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }
    if(req.userData.user_type==='System'){
        newUser = encryptUserPassword(req.body.username, req.body.password);
    // Admin created without affiliation
    ResearcherDB.create({
        username: newUser.username,
        salt: newUser.salt || '',
        saltedHash: newUser.saltedHash || '',
        first_name: req.body.first_name,
        last_name: req.body.last_name,
        email: req.body.email || '',
        description: req.body.description ||''
    },function(err,user){
        if(err){
            console.log(err);
            return res.status(500).send('Unable to create new user');
        }
        user=deleteSaltAndHash(user);
        return res.status(200).send(user);
    })
    }else{
        return res.status(401).send('Unauthorized');
    }
})
router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    ResearcherDB.findOne({username:req.body.username},function(err, user){
        // There should only be one system
        if (err) {
            return res.status(500).send(err);
        } else if (user === null) {
            return res.status(404).send(req.body.username + ' is not found.');
        } else {
            if (!checkPassword(user, req.body.password)) {
                return res.status(401).send('Password is incorrect.');
            } else {
                console.log(user)
                // Setup cookie and session for this user
                const token = jwt.sign(
                    { /*email:user.username,*/ userId:user._id,user_type:ResearcherDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "1h" }
                  );
                  
                 return res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                  });
                
            }
        }
    })
})
module.exports = router;