USE production_database;
DROP TABLE progressiveWebAppMsgs;
CREATE TABLE progressiveWebAppMsgs(
	id varchar(255),
    createdAt date,
    updatedAt date,
    userEmail varchar(255),
    userFirstName varchar(255),
    userLastName varchar(255),
    message varchar(255),
    date DATETIME
);

SELECT * FROM production_database.progressiveWebAppMsgs;
SELECT * FROM production_database.residents;
SELECT * FROM production_database.EPAUs;