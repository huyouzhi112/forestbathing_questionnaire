const express = require("express");
const mysql = require("mysql");

const PORT = process.env.PORT || 8000;

const app = express();

var con = mysql.createConnection({
  host: "localhost",
  user: "user",
  password: "CN9k%RyQdzN_45jV",
  database: "centivizer",
});
con.connect(function (err) {
  if (err) throw err;
});

app.get("/api/messages", (req, res) => {
  con.query(
    "SELECT * FROM centivizer.progressiveWebAppMsgs;",
    function (err, result, fields) {
      if (err) throw err;
      res.json(result);
      console.log(result);
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server listening on ${PORT}`);
});
