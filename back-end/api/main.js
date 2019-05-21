var express = require('express');
var crypto = require('crypto');
const jwt = require("jsonwebtoken");

var router = express.Router();

// Connect to Database
var UserDB = require('../models/user');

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
    UserDB.findOne({username: req.body.username}, function(err, user) {
        if (err) {
            return res.status(500).send(err);
        } else if (user === null) {
            return res.status(404).send(req.body.username + ' is not found.');
        } else {
            if (!checkPassword(user, req.body.password)) {
                return res.status(401).send('Password is incorrect.');
            } else {
                // Setup cookie and session for this user
                const token = jwt.sign(
                    { email: user.email, userId: user._id,user_type:user.user_type },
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