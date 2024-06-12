const WEEKLY_STATS = [];

const generateWeeklyStats = (
  monthStartDate,
  totalDistanceTravelledArray // Expect 4 elements
) => {
  return {
    monthStartDate,
    totalDistanceTravelledArray,
  };
};

WEEKLY_STATS.push(
  generateWeeklyStats(new Date("06/01/2023, 12:00:00 AM"), [60, 40, 25, 60])
);
WEEKLY_STATS.push(
  generateWeeklyStats(new Date("07/01/2023, 12:00:00 AM"), [70, 50, 40, 50])
);
WEEKLY_STATS.push(
  generateWeeklyStats(new Date("08/01/2023, 12:00:00 AM"), [60, 40, 50, 60])
);

export default WEEKLY_STATS;
