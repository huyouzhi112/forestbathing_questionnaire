

const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.office365.com",
    port: 587,
    secure:false, // upgraded later with STARTTLS
    auth:{
        user:"2572397890@qq.com",
        pass:"Xzc00425.",
    },
});

const options = {
    from: "2572397890@qq.com",
    to: "howard.xiao@mail.utoronto.ca",
    subject:"nodemailer test",
    text: "nodemailer test",
    //html: "<div> nodemailer test </div>"
};

transporter.sendMail(options,(err, info) => {
    if (err) {
        console.log(err);
    } else{
        console.log(info);
    }
})