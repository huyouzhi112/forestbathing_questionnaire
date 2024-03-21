const USERS_LIST = [];

const generateUserItem = (
  userId,
  rfid,
  recentlyUsedUnitId,
  recentTimePlayed
) => {
  return {
    userId,
    rfid,
    recentlyUsedUnitId,
    recentTimePlayed,
  };
};

USERS_LIST.push(generateUserItem("E123459ds", "E7893492009ds", 7034, new Date("06/19/2023, 12:00:00 AM")));
USERS_LIST.push(generateUserItem("A987654as", "A5678901234as", 5098, new Date("05/21/2023, 03:30:00 PM")));
USERS_LIST.push(generateUserItem("C345678we", "C8765432108we", 2345, new Date("08/14/2023, 08:45:00 AM")));
USERS_LIST.push(generateUserItem("B456789zx", "B1234567899zx", 8097, new Date("09/30/2023, 06:15:00 AM")));
USERS_LIST.push(generateUserItem("D567890cv", "D0987654320cv", 1203, new Date("07/08/2023, 01:20:00 PM")));
USERS_LIST.push(generateUserItem("F678901bn", "F2345678901bn", 4096, new Date("10/12/2023, 05:45:00 PM")));
USERS_LIST.push(generateUserItem("G789012ty", "G0123456782ty", 6087, new Date("11/25/2023, 09:10:00 AM")));
USERS_LIST.push(generateUserItem("H890123ui", "H9876543213ui", 9056, new Date("04/02/2023, 02:30:00 PM")));
USERS_LIST.push(generateUserItem("I901234gh", "I5432109874gh", 3456, new Date("12/07/2023, 04:20:00 AM")));
USERS_LIST.push(generateUserItem("J012345nm", "J6789012345nm", 7089, new Date("02/18/2023, 11:15:00 PM")));
USERS_LIST.push(generateUserItem("K123456qw", "K1098765436qw", 9023, new Date("09/05/2023, 07:50:00 AM")));
USERS_LIST.push(generateUserItem("L234567er", "L7654321097er", 2340, new Date("01/14/2023, 06:25:00 PM")));
USERS_LIST.push(generateUserItem("M345678ty", "M2109876548ty", 5098, new Date("03/28/2023, 10:40:00 AM")));
USERS_LIST.push(generateUserItem("N456789ui", "N8765432109ui", 8034, new Date("07/09/2023, 03:05:00 PM")));
USERS_LIST.push(generateUserItem("O567890gh", "O1234567890gh", 1206, new Date("05/16/2023, 01:55:00 AM")));
USERS_LIST.push(generateUserItem("P678901nm", "P2345678901nm", 4092, new Date("08/21/2023, 08:30:00 AM")));
USERS_LIST.push(generateUserItem("Q789012qw", "Q0123456782qw", 6056, new Date("10/03/2023, 04:10:00 PM")));
USERS_LIST.push(generateUserItem("R890123er", "R9876543213er", 2309, new Date("06/11/2023, 11:45:00 PM")));
USERS_LIST.push(generateUserItem("S901234ty", "S5432109874ty", 7081, new Date("12/19/2023, 07:20:00 AM")));
USERS_LIST.push(generateUserItem("T012345ui", "T6789012345ui", 9034, new Date("02/05/2023, 05:35:00 PM")));
USERS_LIST.push(generateUserItem("U123456gh", "U1098765436gh", 5043, new Date("04/30/2023, 09:50:00 AM")));

export default USERS_LIST;
