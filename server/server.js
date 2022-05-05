const express = require("express");
const mysql = require("mysql");

const PORT = process.env.PORT || 8000;

const app = express();

var con = mysql.createConnection({
  host: "localhost",
  user: 'ucentivizerBEuser',
  password: 'pABkdmmtyphlphT43@',
  database: 'production_database',
});
con.connect(function (err) {
  if (err) throw err;
});

app.get("/api/messages", (req, res) => {
  con.query(
    "SELECT * FROM production_database.progressiveWebAppMsgs;",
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
