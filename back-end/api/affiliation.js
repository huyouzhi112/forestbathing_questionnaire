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
    .get(function(req, res) {
        if (req.userData.user_type === 'System') {
            AffiliationDB.find({}, function(err, sessions) {
                if (err) {
                    return res.status(500).send('Cannot retrieve Sessions data.');
                }
                return res.status(200).send(sessions);
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })
    .post(function(req, res) {
        if (req.userData.user_type === 'System') {
            if (!req.body.affiliation_name) {
                return res.status(400).send('Bad Request');
            }
            AffiliationDB.create({
                affiliation_name: req.body.affiliation_name,
                address: req.body.address || '',
                num_of_units: req.body.num_of_units || 0,
                num_of_ppl_dementia: req.body.num_of_ppl_dementia || 0,
                admin_id: req.body.admin_id || 0,
                staff_ids: req.body.staff_ids || [],
                group_ids: req.body.group_ids || [],
            }, function(err, affiliation) {
                if (err) {
                    return res.status(500).send('Internal error');
                }
                return res.status(201).send('Affiliation successfully created');
            })
        } else {
            return res.status(401).send('Unauthorized');
        }
    })

router.route('/:affiliation_id')
    .get(function(req, res) {
        if (req.userData.user_type === 'System') {
            AffiliationDB.findById(req.params.affiliation_id, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(404).send('Affiliation is not found.');
                }
                return res.status(200).send(affiliation);
            })
        }
        if (req.userData.user_type === 'Admin') {
            AffiliationDB.findOne({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
                if (err) {
                    return res.status(500).send(err);
                }
                if (!affiliation) {
                    return res.status(401).send('Unauthorized');
                }
                return res.status(200).send(affiliation);
            })
        }
        return res.status(401).send('Unauthorized');
    })

    .put(function(req, res) {
    if(req.userData.user_type==='System'){
      AffiliationDB.findByIdAndUpdate(req.params.affiliation_id, req.body, function(err, affiliation) {
          if (err) {
              return res.status(500).send(err);
          }
          return res.status(200).send(affiliation);
      })
    }
    if (req.userData.user_type === 'Admin') {
        AffiliationDB.findByIdAndUpdate({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
            if (err) {
                return res.status(500).send(err);
            }
            if (!affiliation) {
                return res.status(401).send('Unauthorized');
            }
            return res.status(200).send(affiliation);
        })
    }
        return res.status(401).send('Unauthorized');
    })

    .delete(function(req, res) {
      if(req.userData.user_type==='System'){
        AffiliationDB.findByIdAndDelete(req.params.affiliation_id, function(err, affiliation) {
            if (err) {
                return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliation_id + '.');
            }
            return res.status(200).send('Staff: '+ req.params.affiliation_id + ' was deleted.');
        }
      }
      if(req.userData.user_type==='Admin'){
        AffiliationDB.findByIdAndDelete({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, affiliation) {
            if (err) {
                return res.status(500).send('There was a problem deleting affiliation,' + req.params.affiliation_id + '.');
            }
            if (!affiliation) {
                return res.status(401).send('Unauthorized');
            }
            return res.status(200).send('Staff: '+ req.params.affiliation_id + ' was deleted.');
        })
    }
    return res.status(401).send('Unauthorized');
  }

router.route('/:affiliation_id/residents')
.get(checkAuth, function(req,res)){
  if(req.userData.user_type === 'System'){
    ResidentDB.find({affiliation_id: req.params.affiliation_id}, function(err, resident)){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(resident);
    }
  }

  if(req.userData.user_type === 'Admin'){
    ResidentDB.findOne({_id: req.params.affiliation_id, admin_id: req.userData.userID}, function(err, resident)){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(401).send('Unauthorized');
      }
      return res.status(200).send(resident);
    }
  }

  if(req.userData.user_type === 'Staff'){
    ResidentDB.findOne({_id: req.params.affiliation_id, user_id: req.userData.userID}, function(err, resident)){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(401).send('Unauthorized');
      }
      return res.status(200).send(resident);
    }
  }
}

router.route('/:affiliation_id/admin')
.get(checkAuth, function(req,res)){
  if(req.userData.user_type === 'System'){
    AdminDB.find({affiliation_id: req,params.affiliation_id}, function(err, admin)){
      if(err){
        return res.status(500).send(err);
      }
      return res.status(200).send(admin);
    }
  }
  if(req.userData.user_type === 'Admin'){
    AdminDB.findOne({_id: req.params.affiliation_id, user_id: req.userData.userID}, function(err, admin)){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(401).send('Unauthorized');
      }
      return res.status(200).send(admin);
    }
  }
  return res.status(401).send('Unauthorized');
}

router.route('/:affiliation_id/staffs')
.get(function(req,res)){
  if(req.userData.user_type === 'System'){
    StaffDB.find({affiliation_id: req.params.affiliation_id}, function(err, staffs) {
        if (err) {
            return res.status(500).send(err);
        }
        return res.status(200).send(staff);
    })
  }
  if(req.userData.user_type === 'Admin'){
    StaffDB.findOne({_id: req.params.affiliation_id, user_id: req.userData.userID}, function(err,staffs)){
      if(err){
        return res.status(500).send(err);
      }
      if(!affiliation){
        return res.status(401).send('Unauthorized');
      }
      return res.status(200).send(staff);
    }
    return res.status(401).send('Unauthorized');
}

}
