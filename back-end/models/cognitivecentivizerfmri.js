var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerFMRISchema = new mongoose.Schema({
    guest_id: String, // datetime + name or something 
    age: Number,
    studyName: String, 
    sessionNumber: String,
    participantName: String,
    firstTrigger:Number,
    firstTriggerOfRun:Number,
    firstMole:Number,
    datetime:Date,
    start_time:Number,
    end_time:Number,
    gameID: String,
    datetime: Date,
    interactions: [{
        timeUp: Number,
        timeSinceFirstTriggerOfRun:Number,
        timeSinceInitialTrigger:Number,
        timeSinceRunStart:Number,
        timeSinceTrigger: Number,
        responseTime: Number,
        hitType: String,
        targetHole: Number,
        holeRow: Number,
        holeColumn: Number,
        currentScore: Number,
        triggers: Array,
    }],
    triggers: [{
        time: Number,
        trigger: Number
    }],
    finalScore: Number,
    gameVersion: String,
    runNumber:Number,

    ip_address:String // FRMI
}/* ,{ autoIndex: false } */)
cognitiveCentivizerFMRISchema.index({guest_id:1}); // schema level
module.exports = mongoose.model('CognitiveCentivizerFMRI', cognitiveCentivizerFMRISchema)
