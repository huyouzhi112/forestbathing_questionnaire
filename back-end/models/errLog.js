var mongoose = require('mongoose')

var errorLogSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    log:Object,
    error:Object
})

module.exports = mongoose.model('ErrorLog', errorLogSchema)
