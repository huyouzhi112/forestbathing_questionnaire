var express = require('express');
var router = express.Router();

var crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth')
// Connect to database
var AdminDB = require('../models/user_models.js/admin')
var AffiliationDB = require('../models/affiliation');

// Delete salt and saltedHash after finish signing up
function deleteSaltAndHash(user){
    user.salt='';
    user.saltedHash='';
    return user;
}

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

router.get('/',checkAuth, function(req, res) {
    if(req.userData.user_type!=='System'){
        return res.status(401).send("Unauthorzied");
    }
    else{AdminDB.find({}, function(err, users) {
        if (err) {
            return res.status(500).send(err);
        }
        // let missing=[];
        users.forEach((user)=>{
            user = deleteSaltAndHash(user);
            /*AffiliationDB.findById(user.affiliation_id,function(err, affiliation){
                if(err){
                    console.log(err);
                }else if(!affiliation){
                    //Cannot do return within for loop, only return once
                    // return res.status(500).send('Could not match admin to affiliation');
                    // missing.push(user._id + 'is missing an affiliation');
                }else{
                    user.affiliation_name=affiliation.affiliation_name;
                }
            })*/
        })
        return res.status(200).send(users);
    })
}
})
router.route('/:adminID')
    .get(checkAuth,function(req, res) {
    // If system send back everything
    if(req.userData.user_type==='System'){
        AdminDB.findById(req.params.adminID, function(err, user) {
            if (err) {
                return res.status(500).send(err);
            }
            if(!admin){
                return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        })
        
    }else if(req.userData.user_type==='Admin'){
        //Otherwise check authorization for admin, token admin must be same as parameter admin
        AdminDB.findById(req.params.adminID, function(err, user) {
            if (err) {
                return res.status(500).send(err);
            }
            if(req.userData.userID===req.params.adminID){
                user = deleteSaltAndHash(user);
                return res.status(200).send(user);
            }else{
                console.log(req.userData)
                console.log(req.params.adminID)
                return res.status(401).send("Unauthorized");
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
    })
    .put(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            AdminDB.findByIdAndUpdate(req.params.adminID, req.body, function(err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!admin){
                    return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
                }
                user = deleteSaltAndHash(user);
                return res.status(200).send(user);
            })
        }else if(req.userData.user_type==='Admin'){
            //If token is an admin type, user must be admin in the request params and admin of the affiliation
            // could replace by just if(req.userData.userID===req.params.adminID){update}
            AdminDB.findById(req.params.adminID, function(err, user) {
                if (err) {
                    return res.status(500).send(err);
                }
                if(!admin){
                    return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
                }
                AffiliationDB.findById(user.affiliation_id,function(err,affiliation){
                    if(err){
                        return res.status(500).send(err);
                    }
                    // Checking authorization token user must be affiliation's admin and request params admin
                    if(affiliation.admin_id===req.userData.userID){
                        //update user 
                        user.update(req.body, function(err, _user) {
                            if (err) {
                                return res.status(500).send(err);
                            }
                            _user = deleteSaltAndHash(_user);
                            return res.status(200).send(_user);

                        })
                    }else{
                        return res.status(401).send("Unauthorized");
                    }
    
                })
            })

        }else{
            return res.status(401).send("Unauthorized");
        }

    })
    .delete(checkAuth,function(req, res) {
        if(req.userData.user_type==='System'){
            AdminDB.findByIdAndDelete(req.params.adminID, function(err, admin) {
                if (err) {
                    return res.status(500).send('There was a problem deleting the resident,' + req.params.adminID + '.');
                }
                if(!admin){
                    return res.status(404).send('Unable to find adminID: ' + req.params.adminID);
                }
            if(admin.affiliation_id){
                AffiliationDB.findOneAndUpdate({admin_id:req.params.adminID},{admin_id:''},function(err,affiliation){
                    if(err){
                        return res.status(500).send('There was a problem updating admin of affiliationID: ' + affiliation._id);
                    }
                    if(!affiliation){
                        return res.status(404).send('Unable to find affiliationID: ' + admin.affiliation_id);
                    }                })
                return res.status(200).send('Staff deleted and updated sucessfully affiliationID' + affiliation._id);
            }


            return res.status(200).send('Staff: '+ req.params.adminID + ' was deleted.');


        })
        }else{
            return res.status(401).send("Unauthorized");
        }
    })



    /// need to fix
router.post('/signup', function(req, res) {
    // get from middle ware the usertype
    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    newUser = encryptUserPassword(req.body.username, req.body.password);
    // Admin created without affiliation
    AdminDB.create({
        username: newUser.username,
        salt: newUser.salt || '',
        saltedHash: newUser.saltedHash || '',
        first_name: req.body.first_name,
        middle_name: req.body.middle_name || '',
        last_name: req.body.last_name,
        birth_date:req.body.birth_date||'',
        age:req.body.age || -1,
        gender: req.body.gender || '',
        email: req.body.email || '',
        country: req.body.country || '',
        photo:req.body.photo||'',
        affiliation_id: null,
        subscription_status: true
    },function(err,admin){
        if(err){
            console.log(err);
            return res.status(500).send('Unable to create new admin');
        }
        admin=deleteSaltAndHash(admin);
        return res.status(200).send(admin);
    })
})

// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};

router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    AdminDB.findOne({username:req.body.username},function(err, user){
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
                    { /*email:user.username,*/ userId:user._id,user_type:AdminDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "1h" }
                  );
                  
                 return res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                  });
                // res.cookie("username", user.username);
                // res.cookie("userID", user._id);
                
            }
        }
    })
})

router.post('/logout',checkAuth, function(req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    return res.status(200).send('Success');
})
module.exports = router;