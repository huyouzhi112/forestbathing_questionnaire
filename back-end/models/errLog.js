var mongoose = require('mongoose')

var errorLogSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    log:Object
})

module.exports = mongoose.model('ErrorLog', errorLogSchema)
