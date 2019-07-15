var mongoose = require('mongoose')
var validator = require('validator')

var groupSchema = new mongoose.Schema({
    group_name: {
        type: String,
        maxlength:50,
        minlength:3,
        required: true
    },
    description:{
        type:String,
        maxlength:20000

    },
    staff_ids: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Staff'
    }],
    resident_ids: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Resident'
    }],
    affiliation_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Affiliation'
    }
})

module.exports = mongoose.model('Group', groupSchema)
