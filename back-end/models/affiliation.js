var mongoose = require('mongoose')
var validator = require('validator')

var affiliationSchema = new mongoose.Schema({
    affiliation_name: {
        type: String,
        required: true
    },
    address: String,
    num_of_units: Number,
    num_of_ppl_dementia: Number,
    original_admin_id:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    },
    admin_id:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin'
    }],
    // users who belong to this affiliation
    staff_ids: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Staff'
    }],
    resident_ids: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resident'
    }],
    group_ids:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group'
    }],
    linked_account_ids:[{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'LinkedAccount'
    }]
})

module.exports = mongoose.model('Affiliation', affiliationSchema)
