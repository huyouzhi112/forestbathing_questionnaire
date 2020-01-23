var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  guest_id: Number,
  affiliation_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Affiliation'
  },
  group_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group'
  },
  gender: String,
  age: Number,
  // city:String,
  // ethnicity:String,
  education: String,
  gameID: String,
  datetime: Date,
  activity: String,
  currentDeviceID:String,
  interactions: [{
    holeRow: Number,
    holeColumn: Number,
    responseTime: Number,
    hitType: String,
    rule: Number, 
    ruleSwitch: Number,
    holeProb: String,
    waitTime: Number,
    targetColumn:Number,
    targetRow:Number, 
    currentScore: Number
  }],
  finalScore: Number,
  gameVersion: String,
  ip_address:String
}/* ,{ autoIndex: false } */)
cognitiveCentivizerSchema.index({ affiliation_id: 1, user_id: 1 }); // schema level
module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
