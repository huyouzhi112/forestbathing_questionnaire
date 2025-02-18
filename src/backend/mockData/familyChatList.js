const FCHAT_LIST = [];

const generateFamilyChatItem = (
  name,
  rfid,
  onlineStatus
) => {
  return {
    name,
    rfid,
    onlineStatus,
  };
};

FCHAT_LIST.push(generateFamilyChatItem("To be entered", "E7893492009ds", true));
FCHAT_LIST.push(generateFamilyChatItem("To be entered", "A5678901234as", false));

export default FCHAT_LIST;
