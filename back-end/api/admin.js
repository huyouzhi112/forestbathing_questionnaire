var express = require('express');
var router = express.Router();

var crypto = require('crypto');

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
// non detailed get of all user
/*router.get('/nondetailed', function(req, res) {
    if(req.userData.user_type==='System' || req.user.user_type==='Researcher'){
        AdminDB.find({}, function(err, users) {
            if (err) {
                return res.status(500).send(err);
            }
            // remove sensitive information
            users.forEach((user)=>{
                user = deleteSaltAndHash(user);
                user= deleteSensitiveInformation(user);
                AffiliationDB.findById(user.affiliation_id,function(err, affiliation){
                    if(err){
                        console.log(err);
                        // return res.status(500).send('Could not match admin to affiliation');
                    }else{
                        user.affiliation_name=affiliation.affiliation_name;
                    }
                })
            })
            return res.status(200).send(users);
        })
    }else{
        return res.status(401).send("Unauthorzied");
    }
})*/
router.get('/', function(req, res) {
    if(req.userData.user_type!=='System'){
        return res.status(401).send("Unauthorzied");
    }
    AdminDB.find({}, function(err, users) {
        if (err) {
            return res.status(500).send(err);
        }
        users.forEach((user)=>{
            user = deleteSaltAndHash(user);
            AffiliationDB.findById(user.affiliation_id,function(err, affiliation){
                if(err){
                    console.log(err);
                    // return res.status(500).send('Could not match admin to affiliation');
                }else{
                    user.affiliation_name=affiliation.affiliation_name;
                }
            })
        })
        return res.status(200).send(users);
    })
})
router.route('/:adminID')
    .get(function(req, res) {
    // If system send back everything
    if(req.userData.user_type==='System'){
        AdminDB.findById(req.params.adminID, function(err, user) {
            if (err) {
                return res.status(500).send(err);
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
                return res.status(401).send("Unauthorized");
            }
        })
    }else{
        return res.status(401).send("Unauthorized");
    }
    })
    .put(function(req, res) {
        if(req.userData.user_type==='System'){
            AdminDB.findByIdAndUpdate(req.params.adminID, req.body, function(err, user) {
                if (err) {
                    return res.status(500).send(err);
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
    .delete(function(req, res) {
        if(req.userData.user_type==='System'){
            AdminDB.findByIdAndDelete(req.params.adminID, function(err, admin) {
                if (err) {
                    return res.status(500).send('There was a problem deleting the resident,' + req.params.adminID + '.');
                }
                return res.status(200).send('Staff: '+ req.params.adminID + ' was deleted.');
            })
            AffiliationDB.findOneAndUpdate({admin_id:req.params.adminID},{admin_id:''},function(err,affiliation){
                if(err){
                    return res.status(500).send('There was a problem updating admin of affiliationID: ' + affiliation._id);
                }
                return res.status(200).send('Updated sucessfully affiliationID' + affiliation._id);
            })
        }else{
            return res.status(401).send("Unauthorized");
        }
    })



    /// need to fix
router.post('/signup', function(req, res) {
    console.log(req.body);
    // get from middle ware the usertype
    // req.userData.user_type;


    // Add this user to User Database
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    newUser = encryptUserPassword(req.body.username, req.body.password);

    if (req.body.affiliation_name) {
        // must be authenticated admin for affiliation
        // req.body.affiliation_id = [];
        // Find group(s) and add this user to group(s)
        // for (var i = 0; i < req.body.groupName.length; i++) {
            if(req.userData.user_type!=='Admin'/*||req.userData.user_type==='Staff'*/){
                return res.status(401).send('User is not authenticated to sign up');
            } else {
                UserDB.findOne({username: req.body.username}, function(err, admin) {
                    if (err || admin == null) {
                        return res.status(404).send('Admin was not found.');
                    }
                    AffiliationDB.findOne({affiliation_name: req.body.affiliation_name}, function(err, affiliation) {
                        if (err) {
                            return res.status(404).send('Affiliation ' + req.body.affiliation_name + ' was not found.');
                        } else {
                            //req.body.affiliation_id;//groupID.push(group._id);
                            UserDB.create({
                                username: newUser.username,
                                salt: newUser.salt || '',
                                saltedHash: newUser.saltedHash || '',
                                first_name: req.body.first_name,
                                middle_name: req.body.middle_name || '',
                                last_name: req.body.last_name,
                                birth_date:req.body.birth_date,
                                age:req.body.age || -1,
                                gender: req.body.gender || '',
                                email: req.body.email || '',
                                country: req.body.country || '',
                                session_ids: {},
                                status: req.body.status || '',
                                // photo:
                                // audio:
                                group_id: req.body.groupID || '',
                                affiliation_id: affiliation._id || '',
                                user_type: req.body.user_type,
                                subscription_status: true,
                                linked_accounts: []
                            },
                            function (err, user) {
                                if (err) {
                                    console.log(err);
                                    return res.status(500).send('There was a problem adding the user information to the database.');
                                }
                                // for (var i = 0; i < req.body.groupID.length; i++) {
                                //     GroupDB.findOneAndUpdate({_id: req.body.groupID[i]}, { $push: {userIDs: user._id}}, function(err, group) {
                                //         if (err) {
                                //             return res.status(500).send('Cannot add userID: ' + user._id + ' to group: ' + group.groupName);
                                //         }
                                //     });
                                //     UserDB.findOneAndUpdate({_id: user._id}, { $push: {groupIDs: req.body.groupID[i]}}, function(err, userUpdate) {
                                //         if (err) {
                                //             console.log(err);
                                //             return res.status(500).send('Cannot add groupID to userID: ' + user._id);
                                //         }
                                //     });
                                // }
                                // user.groupIDs = req.body.groupID;
                                deleteSaltAndHash(user);
                                return res.status(200).send(user);
                            });
                        }
                    })
                })
            }
        // }       
    } else {
        UserDB.create({
            username: newUser.username,
            salt: newUser.salt || '',
            saltedHash: newUser.saltedHash || '',
            first_name: req.body.first_name,
            middle_name: req.body.middle_name || '',
            last_name: req.body.last_name,
            birth_date:req.body.birth_date,
            age: req.body.age || -1,
            gender: req.body.gender || '',
            email: req.body.email || '',
            country: req.body.country || '',
            session_ids: {},
            status: req.body.status || '',
            // photo:
            // audio:
           // group_id: /*req.body.groupID ||*/ {},
           // affiliation_id: "Regular",//affiliation._id || [],
           
            // Account that doesn't belong to any affiliation
            user_type: "Regular",
            subscription_status:true,
            linked_accounts:[]
        },
        function (err, user) {
            if (err) {
                console.log(err);
                return res.status(500).send('There was a problem adding the user information to the database.');
            }
            user = deleteSaltAndHash(user);
            return res.status(200).send(user);
        });
    }
})


router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    AdminDB.find(function(err, user){
        // There should only be one system
        if (err || user.length>1) {
            return res.status(500).send(err);
        } else if (user === null) {
            return res.status(404).send(req.body.username + ' is not found.');
        } else {
            if (!checkPassword(user, req.body.password)) {
                return res.status(401).send('Password is incorrect.');
            } else {
                // Setup cookie and session for this user
                const token = jwt.sign(
                    { email: user.username, userId: user._id,user_type:AdminDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "1h" }
                  );
                  
                  res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                  });
                // res.cookie("username", user.username);
                // res.cookie("userID", user._id);
                
                return res.status(200).send(user);
            }
        }
    })
})

router.post('/logout', function(req, res) {
    // Check session
    // if (res.cookie.username !==)
    // if (req.sessio)
    // Delete session
    return res.status(200).send('Success');
})
module.exports = router;