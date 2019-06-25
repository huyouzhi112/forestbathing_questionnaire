var express = require('express');
var router = express.Router();

var crypto = require('crypto');
const jwt = require("jsonwebtoken");
const checkAuth = require('../middleware/check-auth');
const helper = require('../functions/helper');

// Connect to database
var SystemDB = require('../models/user_models/system');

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
/**
 * Get ALL System admin's username(s)
 */
router.get('/', function(req, res) {
    if (req.userData.user_type !== 'System') {
        return res.status(401).json({ error: 'Unauthorized' });
    }
    SystemDB.find().select('username -_id -__v')
    .then(systems => {
        if (!systems) {
            return res.status(404).json({
                error: 'Unable to fetch system(s)'
            });
        }
        return res.status(200).json({
            system_admin: systems
        });
    })
    .catch(err => {
        return res.status(500).json({
            error: err
        })
    });
})

router.delete('/:systemID',function(req, res) {
    if (req.userData.user_type !== 'System') {
        res.status(401).json({ error: 'Unauthorized' });
    } else {
        SystemDB.findByIdAndDelete(req.params.systemID)
        .then(system => {
            if (!system) {
                return res.status(404).json({ error: 'Unable to delete the system admin ID: ' + req.params.systemID });
            }
            return res.status(200).json({
                message: 'Syetem admin ID: ' + req.params.systemID + ' deleted successfully'
            })
        })
        .catch(err => {
            return res.status(500).json({
                error: err
            });
        });
    }
    // if(req.userData.user_type==='System'){
    //     SystemDB.findByIdAndDelete(req.params.systemID, function(err, user) {
    //         if (err) {
    //             return res.status(500).send('There was a problem deleting the resident,' + req.params.systemID + '.');
    //         }
    //         return res.status(200).send('System: '+ req.params.systemID + ' was deleted.');
    //     })
    // }else{
    //     return res.status(401).send('Unauthorized');
    // }
})

router.post('/signup',function(req,res){
    if(req.body.superPass!=='KJFDSOJFOIDSHOIHGEFONVCVOINOSOIXFDSJFDSOJ3532'){
        return res.status(401).send({ error: 'Unauthorized' });
    }

    if (!req.body.username || !req.body.password) {
        return res.status(400).json({ error: 'No username or password'});
    }

    newUser = helper.encryptUserPassword(req.body.password);
    SystemDB.create({
        username: req.body.username,
        salt: newUser.salt,
        saltedHash: newUser.saltedHash
    })
    .then(system => {
        return res.status(201).json({
            message: 'System admin crreated successfully',
            id: system._id,
            username: system.username
        });
    })
    .catch(err => {
        return res.status(500).json({
            error: err.message
        });
    });
})



// Authentication
var checkPassword = function(username, password){
    var hash = crypto.createHmac('sha512', username.salt);
    hash.update(password);
    var value = hash.digest('base64');
    return (username.saltedHash === value);
};

// Routing
router.post('/login', function(req, res) {
    // Check request body
    console.log(req.body);
    if (!req.body.username || !req.body.password) {
        return res.status(400).send('Bad Request');
    }

    // Encrypt password before query database
    SystemDB.findOne({username:req.body.username},function(err, user){
        // There should only be one system
        if (err ) {
            return res.status(500).send(err);
        }else if (user === null) {
            return res.status(404).send(req.body.username + ' is not found.');
        }else if( user.length>1){
            console.log('Too many systems!')
            return res.status(500).send('Unable to create another system');
        }  else {
            if (!checkPassword(user, req.body.password)) {
                return res.status(401).send('Password is incorrect.');
            } else {
                // Setup cookie and session for this user
                const token = jwt.sign(
                    { email:user.username, userId:user._id,user_type:SystemDB.modelName},
                    "secret_this_should_be_longer",
                    { expiresIn: "100h" }
                  );
                  
                  return res.status(200).json({
                    token: token,
                    expiresIn: 3600,
                    userId: user._id
                  });
                // res.cookie("username", user.username);
                // res.cookie("userID", user._id);
                
                // return res.status(200).send(user);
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