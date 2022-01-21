export const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function daysInMonth(month, year) {
  return new Date(year, month, 0).getDate();
}


export function getWeekName(currWeek, weekStartDates) {

  if ((Number(weekStartDates[currWeek + 1][1]) - 1) == 0) {
    return monthNames[Number(weekStartDates[currWeek][0])] + " " + weekStartDates[currWeek][1] + " - " + monthNames[Number(weekStartDates[currWeek][0])] + " " + daysInMonth(Number(weekStartDates[currWeek][0]) + 1, (new Date).getFullYear());
  }
  return monthNames[Number(weekStartDates[currWeek][0])] + " " + weekStartDates[currWeek][1] + " - " + monthNames[Number(weekStartDates[currWeek + 1][0])] + " " + (Number(weekStartDates[currWeek + 1][1])-1);
}


