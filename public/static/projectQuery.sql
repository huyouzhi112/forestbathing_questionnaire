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

/*creates resident with username: resident and password: Password123!*/
INSERT INTO residents (id, username, salt, saltedHash, first_name, last_name)
VALUES ('f8c4d419-0205-43ef-81e8-bb45514d9dc0', 'resident', 'txreqekJ4RJ1cg5kU8cZSg==', 'PswXiRSa/WsLbYcYAbUeq4Wa+Ibs4m0y+kYiQ+9KRsphN9ZpD2DHzzkcGE0ZTNeiXhl0Yj8tNL+wO2tipPvJPg==', 'Frank', 'Fan');