const express = require('express');
const router = express.Router();
const checkAuth = require('../middleware/check-auth');

const ApplicationDB = require('../models/application');

//
router.route('/')
    .get(async function(req, res) {
        try {
            const application = await ApplicationDB.find().select('-__v');
            return res.status(200).json({
                success: true,
                application: application
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    .post(async function(req, res) {
        if (!req.body.application_name) {
            return res.status(400).json({
                success: false,
                error: 'No application name'
            });
        }
        try {
            const application = await ApplicationDB.create({
                application_name: req.body.application_name,
                detail: req.body.detail || '',
                activities: req.body.activities || []
            });
            return res.status(201).json({
                success: true,
                id: application._id,
                application_name: application.application_name
            })
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })

router.route('/:application_id')
    // Get photo links for a specific user
    .get(async function(req, res) {
        try {
            const application = await ApplicationDB.findById(req.params.application_id).select('-__v');
            if (!application) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch application ID: ' + req.params.application_id
                });
            }
            return res.status(200).json({
                success: true,
                application: application
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    .put(async function(req, res) {
        try {
            const application = await ApplicationDB.findByIdAndUpdate(req.params.application_id, req.body, {new: true}).select('-__v');
            if (!application) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch and update application ID: ' + req.params.application_id
                });
            }
            return res.status(200).json({
                success: true,
                application: application
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    // Delete all photos on delete account
    // Add multiple photos on creating account
    .delete(async function(req, res) {
        try {
            const application = await ApplicationDB.findByIdAndDelete(req.params.application_id).select('-__v');
            if (!application) {
                return res.status(404).json({
                    success: false,
                    error: 'Unable to fetch and delete application ID: ' + req.params.application_id
                });
            }
            return res.status(200).json({
                success: true,
                message: 'Application ID: ' + req.params.application_id + ' deleted successfully'
            });
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message
            });
        }
    })
    // Add a profile picture/Replacing a profile picture
    .post()

// Delete specific photo
// Multiple folders for each type of user, or type of affiliation, or each user?
module.exports = router;
