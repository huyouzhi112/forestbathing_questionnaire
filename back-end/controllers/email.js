const nodemailer = require("nodemailer");

let transporter = nodemailer.createTransport({
	host: "smtp.gmail.com",
	port: 465,
	secure: true, // true for 465, false for other ports
	auth: {
		user: "centivizer.labs@gmail.com", // generated ethereal user
		pass: "asdjkf9AJKL1jpAKj31lma@@", // generated ethereal password
	},
});

exports.sendEmail = function (address, message, htmlMessage) {
	transporter.sendMail({
		from: '"Centivizer 🧠"', // sender address
		to: address, // list of receivers
		subject: "Get on Quick!", // Subject line
		text: message,
		html: htmlMessage
	}).then((info) => {
		console.log("Message sent: %s", info.messageId);
	}).catch(e => {
		console.log('Failed to send email', e.message)
	})


}