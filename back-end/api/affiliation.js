var express = require('express');
var router = express.Router();


//Connect to Database
var UserDB = require('../models/user');
var ResidentDB = require('../models/resident');
var AffiliationDB = require('../models/affiliation');
var GroupDB = require('../models/group');
var ScoresDB = require('../models/score');
var expDB = require('../models/experientialcentivizer');
var pedDB = require('../models/pedalexerciser');
var travDB = require('../models/travelvideo');
var AdminDB = require('../models/admin');
var StaffDB = require('../models/staff');

router.route('/')
if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin' && req.userData.affiliation_id !== res.userData.affiliation_id)){
    return res.status(401).send("Unauthorized");
}
    .get(function(req, res) {
        AffiliationDB.find({}, function(err, sessions) {
            if (err) {
                return res.status(500).send('Cannot retrieve Sessions data.');
            }
            return res.status(200).send(sessions);
        })
    })
    .post(function(req, res) {
        console.log(req.body);
        console.log(req.body.age);
        if (!req.body.residentID) {
            return res.status(400).send('Bad Request');
        }

router.route('/:affiliation_id')

.get(function(req, res) {
  if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin'
   && req.userData.affiliation_id !== res.userData.affiliation_id) ||
   (req.userData.user_type !== 'Staff'&&
   req.userData.affiliation_id !== res.userData.affiliation_id)){
      return res.status(401).send("Unauthorized");
  }
    AffiliationDB.findById(req.params.affiliationID, function(err, affiliation) {
        if (err) {
            return res.status(500).send(err);
        }
        return res.status(200).send(affiliation);
    })
})

.put(function(req,res)){
  if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin'
   && req.userData.affiliation_id !== res.userData.affiliation_id)){
     return res.status(401).send("Unauthorized");
   }
   AffiliationDB.findByIdAndUpdate(req.params.affiliationID, req.body, function(err, affiliation) {
       if (err) {
           return res.status(500).send(err);
       }
       return res.status(200).send(affiliation);
   })

.delete(function(req,res)){
  if(req.userData.user_type!=='System' || req.userData.user_type!=='Admin' && req.userData.affiliation_id !== res.userData.affiliation_id){
      return res.status(401).send("Unauthorized");
  }
    AffiliationDB.findByIdAndDelete(req.params.affiliationID, function(err, affiliation) {
        if (err) {
            return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliationID + '.');
        }
        return res.status(200).send('Staff: '+ req.params.affiliationID + ' was deleted.');
    }
}
}

router.route('/:affiliation_id/residents')
.get(function(req,res)){
  if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin'
   && req.userData.affiliation_id !== res.userData.affiliation_id) ||
   (req.userData.user_type !== 'Staff'&&
   req.userData.affiliation_id !== res.userData.affiliation_id)){
      return res.status(401).send("Unauthorized");
  }
      ResidentDB.find({affiliationID: req.params.affiliationID}, function(err, resident) {
          if (err) {
              return res.status(500).send(err);
          }
          return res.status(200).send(resident);
      })
  })

}


router.route('/:affiliation_id/admin')
.get(function(req,res)){
  if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin'
   && req.userData.affiliation_id !== res.userData.affiliation_id)){
     return res.status(401).send("Unauthorized");
   }
   .get(function(req, res) {
       // Find the scores of specific userID
       AdminDB.find({affiliationID: req.params.affiliationID}, function(err, admin) {
           if (err) {
               return res.status(500).send(err);
           }
           return res.status(200).send(admin);
       })
   })
}

outer.route('/:affiliation_id/staffs')
.get(function(req,res)){
  if(req.userData.user_type!=='System' || (req.userData.user_type!=='Admin'
   && req.userData.affiliation_id !== res.userData.affiliation_id)){
     return res.status(401).send("Unauthorized");
   }
       StaffDB.find({affiliationID: req.params.affiliationID}, function(err, scores) {
           if (err) {
               return res.status(500).send(err);
           }
           return res.status(200).send(staff);
       })
   })

}
