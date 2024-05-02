const USAGE_REPORTS = [];

const generateUsageReport = (
  unitId,
  userId,
  videoTitle,
  startTime,
  pedals,
  timePedalling,
  duration,
  pedalsPerMinute,
  totalDistanceInKm,
  videoPlaythroughPercentage
) => {
  return {
    unitId,
    userId,
    videoTitle,
    startTime,
    pedals,
    timePedalling,
    duration,
    pedalsPerMinute,
    totalDistanceInKm,
    videoPlaythroughPercentage,
  };
}

USAGE_REPORTS.push(generateUsageReport(7001, "E123459ds", "UBC 1", new Date("06/11/2023, 12:00:00 AM"), 174, "02:02:00", "02:05:00", 78.21, 1.57, 100));
USAGE_REPORTS.push(generateUsageReport(7002, "J567890kl", "UBC 6", new Date("06/16/2023, 08:12:17 AM"), 193, "02:10:15", "02:15:30", 79.47, 1.75, 96));
USAGE_REPORTS.push(generateUsageReport(7003, "K678901mn", "UBC 7", new Date("06/17/2023, 04:35:22 PM"), 155, "02:25:40", "02:30:00", 67.28, 1.45, 88));
USAGE_REPORTS.push(generateUsageReport(7004, "L789012op", "UBC 8", new Date("06/18/2023, 12:55:08 AM"), 210, "01:55:55", "02:05:15", 86.13, 2.10, 99));
USAGE_REPORTS.push(generateUsageReport(7005, "M890123qr", "UBC 9", new Date("06/19/2023, 07:45:44 AM"), 185, "02:15:30", "02:20:45", 76.85, 1.88, 94));
USAGE_REPORTS.push(generateUsageReport(7006, "N234567st", "UBC 10", new Date("06/20/2023, 01:30:00 PM"), 200, "02:30:00", "02:45:00", 80.50, 2.30, 97));
USAGE_REPORTS.push(generateUsageReport(7007, "O345678uv", "UBC 11", new Date("06/21/2023, 09:10:45 AM"), 180, "02:15:00", "02:30:30", 75.20, 2.00, 92));
USAGE_REPORTS.push(generateUsageReport(7008, "P456789wx", "UBC 12", new Date("06/22/2023, 06:20:30 PM"), 220, "02:45:30", "03:00:15", 82.10, 2.50, 98));
USAGE_REPORTS.push(generateUsageReport(7009, "Q567890yz", "UBC 13", new Date("06/23/2023, 03:40:15 AM"), 190, "02:20:30", "02:35:45", 77.85, 1.95, 95));
USAGE_REPORTS.push(generateUsageReport(7010, "R678901ab", "UBC 14", new Date("06/24/2023, 11:15:22 AM"), 205, "02:55:10", "03:05:20", 83.40, 2.20, 93));
USAGE_REPORTS.push(generateUsageReport(7011, "S789012cd", "UBC 15", new Date("06/25/2023, 05:50:00 PM"), 180, "02:10:00", "02:25:30", 76.75, 1.80, 96));
USAGE_REPORTS.push(generateUsageReport(7012, "T890123ef", "UBC 16", new Date("06/26/2023, 02:25:45 AM"), 195, "02:30:45", "02:45:15", 79.90, 2.05, 99));
USAGE_REPORTS.push(generateUsageReport(7013, "U234567gh", "UBC 17", new Date("06/27/2023, 10:00:30 AM"), 210, "02:45:30", "03:00:45", 82.30, 2.30, 97));
USAGE_REPORTS.push(generateUsageReport(7014, "V345678ij", "UBC 18", new Date("06/28/2023, 06:35:15 PM"), 185, "02:15:15", "02:30:30", 76.20, 1.85, 94));
USAGE_REPORTS.push(generateUsageReport(7015, "W456789kl", "UBC 19", new Date("06/29/2023, 01:10:00 AM"), 200, "02:30:00", "02:45:15", 80.10, 2.10, 98));
USAGE_REPORTS.push(generateUsageReport(7016, "X567890mn", "UBC 20", new Date("06/30/2023, 08:45:45 AM"), 220, "02:55:45", "03:10:00", 84.50, 2.45, 92));

export default USAGE_REPORTS;