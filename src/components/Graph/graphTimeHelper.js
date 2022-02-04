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

function addDays(date, days) {
  let result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function parseDate(date) {
  let parsedDate = Date.parse(date)
  return new Date(parsedDate);
}

export function getWeeklyRange(sundays, currWeekMinutes) {
  // date is parseDate(sundays[currWeekMinutes])
  return monthNames[parseDate(sundays[currWeekMinutes]).getUTCMonth()] + " " + parseDate(sundays[currWeekMinutes]).getUTCDate() + " - " + monthNames[addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCMonth()] + " " + addDays(parseDate(sundays[currWeekMinutes]), 6).getUTCDate()
}


export function getMonthlyData(sundays, dailyMinutesByWeek) {
  let dateFormatSundays = []
  for (let i = 0; i < sundays.length; i++) {
      dateFormatSundays.push(parseDate(sundays[i]))
  }
  let displayFormatSundays = []
  let displayFormatMonths = []
  let nestedArray = []
  let numEntries = []
  let count = 0;
  for (let i = 0; i < dateFormatSundays.length; i++) {
    if (i === 0)
      nestedArray = []
    else if (dateFormatSundays[i].getUTCMonth() !== dateFormatSundays[i-1].getUTCMonth()) {
      displayFormatSundays.push(nestedArray)
      numEntries.push(count)
      count = 0;
      nestedArray = []
    }
    nestedArray.push(shortMonthNames[dateFormatSundays[i].getUTCMonth()] + " " + dateFormatSundays[i].getUTCDate())
    if (nestedArray.length === 1) {
      displayFormatMonths.push(dateFormatSundays[i].getUTCMonth())
    }
    count++;
    if (i === dateFormatSundays.length - 1) {
      displayFormatSundays.push(nestedArray)
      numEntries.push(count)
    }
  }
  let totalMinutesByWeek = []
  let weeklyMinutesArrayCopy = [] // necessary for avoiding undefined array values for some reason
  for (let i = 0; i < dailyMinutesByWeek.length; i++) {
      let weeklyMinutesNestedArrayCopy = []
      let weeklyMinutesSum = 0
      for (let j = 0; j < 7; j++) {
          weeklyMinutesNestedArrayCopy.push(dailyMinutesByWeek[i][j])
          weeklyMinutesSum += dailyMinutesByWeek[i][j]
      }
      weeklyMinutesArrayCopy.push(weeklyMinutesNestedArrayCopy)
      totalMinutesByWeek.push(weeklyMinutesSum)
  }
  let monthlyMinutesArray = []
  let minutesIndex = 0;
  for (let i = 0; i < numEntries.length; i++) {
      let nestedMinutesArray = []
      for (let j = 0; j < numEntries[i]; j++) {
          nestedMinutesArray.push(totalMinutesByWeek[minutesIndex])
          minutesIndex++;
      }
      monthlyMinutesArray.push(nestedMinutesArray)
  }
  return {
    monthlyDataArray: monthlyMinutesArray,
    displayFormatSundays
  };
}


export const shortMonthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]


/**
 * Precondition: arr1.length === arr2.length, and arr1[i].length === arr2[i].length for all i.
 * Return a new array with inner item to be the product of the two
 * @param {number[][]} arr1 Array one 
 * @param {number[][]} arr2 Array two
 */
export function productArray(arr1, arr2) {
  const productArr = [];
  for(let i = 0; i < arr1.length; i ++) {
    const innerArr = [];
    for (let j = 0; j < arr1[i].length; j ++) {
      innerArr.push(arr1[i][j] * arr2[i][j] / 60);
    }
    productArr.push(innerArr);
  }
  return productArr;
}