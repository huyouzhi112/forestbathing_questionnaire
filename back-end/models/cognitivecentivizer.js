var mongoose = require('mongoose')
var validator = require('validator')

var cognitiveCentivizerSchema = new mongoose.Schema({
  user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
  affiliation_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Affiliation'
    },
    group_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Group'
    },
    gender:String,
    age:Number,
    city:String,
    ethnicity:String,
    education:String,
  gameID: Number,
  datetime: Date,
  interactions:[{
    moleType:String,
    responseTime:Number, 
    hitType:String,
    ruleSwitch:Number, 
    holeProb:String, 
    waitTime:Number
  }]
}/* ,{ autoIndex: false } */)
cognitiveCentivizerSchema.index({ affiliation_id: 1,user_id:1}); // schema level
module.exports = mongoose.model('CognitiveCentivizer', cognitiveCentivizerSchema)
