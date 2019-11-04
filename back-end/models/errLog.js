var mongoose = require('mongoose')

var errorLogSchema = new mongoose.Schema({
    datetime:Date,
    activity:String,
    log:Schema.Types.Mixed
})

module.exports = mongoose.model('ErrorLog', errorLogSchema)
