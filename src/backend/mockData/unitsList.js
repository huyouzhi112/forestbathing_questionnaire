const UNITS_LIST = [];

const generateUnitItem = (
  unitId,
  versionNumber,
  wifiConnection,
  recentTimePlayed
) => {
  return {
    unitId,
    versionNumber,
    wifiConnection,
    recentTimePlayed,
  };
};

UNITS_LIST.push(generateUnitItem(7016, "V1.9.2", true, new Date("06/19/2023, 12:00:00 AM")));
UNITS_LIST.push(generateUnitItem(7023, "V2.1.0", true, new Date("07/15/2023, 03:30:00 PM")));
UNITS_LIST.push(generateUnitItem(7045, "V1.8.5", false, new Date("08/21/2023, 08:45:00 AM")));
UNITS_LIST.push(generateUnitItem(7067, "V2.0.1", true, new Date("09/10/2023, 06:15:00 AM")));
UNITS_LIST.push(generateUnitItem(7098, "V1.7.3", true, new Date("10/08/2023, 01:20:00 PM")));
UNITS_LIST.push(generateUnitItem(7123, "V2.2.5", false, new Date("11/12/2023, 05:45:00 PM")));
UNITS_LIST.push(generateUnitItem(7156, "V1.6.8", true, new Date("12/30/2023, 09:10:00 AM")));
UNITS_LIST.push(generateUnitItem(7189, "V2.0.0", false, new Date("02/14/2023, 02:30:00 PM")));
UNITS_LIST.push(generateUnitItem(7210, "V1.5.2", true, new Date("03/22/2023, 04:20:00 AM")));
UNITS_LIST.push(generateUnitItem(7243, "V2.1.3", true, new Date("04/08/2023, 11:15:00 PM")));
UNITS_LIST.push(generateUnitItem(7276, "V1.9.8", false, new Date("05/05/2023, 07:50:00 AM")));
UNITS_LIST.push(generateUnitItem(7301, "V2.0.7", true, new Date("06/14/2023, 06:25:00 PM")));
UNITS_LIST.push(generateUnitItem(7324, "V1.6.4", true, new Date("07/28/2023, 10:40:00 AM")));
UNITS_LIST.push(generateUnitItem(7357, "V2.2.0", false, new Date("08/09/2023, 03:05:00 PM")));
UNITS_LIST.push(generateUnitItem(7390, "V1.8.2", true, new Date("09/20/2023, 01:55:00 AM")));
UNITS_LIST.push(generateUnitItem(7423, "V2.1.8", true, new Date("10/01/2023, 05:45:00 PM")));
UNITS_LIST.push(generateUnitItem(7456, "V1.7.9", false, new Date("11/05/2023, 01:20:00 AM")));
UNITS_LIST.push(generateUnitItem(7489, "V2.0.4", true, new Date("12/18/2023, 06:25:00 PM")));
UNITS_LIST.push(generateUnitItem(7512, "V1.6.0", false, new Date("01/25/2023, 10:40:00 AM")));
UNITS_LIST.push(generateUnitItem(7545, "V2.1.5", true, new Date("02/08/2023, 03:05:00 PM")));
UNITS_LIST.push(generateUnitItem(7578, "V1.9.5", true, new Date("03/30/2023, 01:55:00 AM")));

export default UNITS_LIST;
