const FUSERS_LIST = [];

const generateUserItem = (
  name,
  rfid,
  recentlyUsedUnitId,
  recentTimePlayed
) => {
  return {
    name,
    rfid,
    recentlyUsedUnitId,
    recentTimePlayed,
  };
};

FUSERS_LIST.push(generateUserItem("To be entered", "E7893492009ds", 7034, new Date("06/19/2023, 12:00:00 AM")));
FUSERS_LIST.push(generateUserItem("To be entered", "A5678901234as", 7034, new Date("05/21/2023, 03:30:00 PM")));

export default FUSERS_LIST;
