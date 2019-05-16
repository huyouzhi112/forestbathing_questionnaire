var express = require('express');
var router = express.Router();

// Connect to database
var UserTypeDB = require('../models/userType');

// Routing
router.get('/', function(req, res) {
    UserTypeDB.find({}, function(err, userTypes) {
        if (err) {
            return res.status(500).send(err);
        }
        return res.status(200).send(userTypes);
    })
})

router.post('/', function(req, res) {
    UserTypeDB.create({
        name: req.body.name
    },
    function (err, userType) {
        if (err) {
            return res.status(500).send(err);
        }
        return res.status(200).send(userTypes);
    })
})

module.exports = router;