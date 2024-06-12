const DAILY_STATS = [];

const generateDailyStats = (
  weekStartDate,
  totalDistanceTravelledArray // Expect 7 elements
) => {
  return {
    weekStartDate,
    totalDistanceTravelledArray,
  };
};

DAILY_STATS.push(
  generateDailyStats(
    new Date("06/11/2023, 12:00:00 AM"),
    [60, 80, 40, 70, 60, 30, 60]
  )
);
DAILY_STATS.push(
  generateDailyStats(
    new Date("06/18/2023, 12:00:00 AM"),
    [70, 60, 50, 60, 50, 40, 50]
  )
);
DAILY_STATS.push(
  generateDailyStats(
    new Date("06/25/2023, 12:00:00 AM"),
    [60, 70, 40, 80, 60, 50, 60]
  )
);

export default DAILY_STATS;
