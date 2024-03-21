const API_PREFIX =
  process.env.REACT_APP_BACKEND_URL + "/api/braintaggerDashboard/";

let token = localStorage.getItem("token");

const gameNameToCategory = new Map([
  ["TagMeQuick", "quick"],
  ["TagMeOnly", "only"],
  ["TagMeAgainEasy", "again easy"],
  ["TagMeAgainMedium", "again medium"],
  ["TagMeSwitch", "switch"],
  ["TagMeWhere", "where"],
  ["TagMeBigger", "bigger"],
]);

/**
 * Get the data for the donut data (favourite game data)
 * @param {Object} data List of objects d where we can access d.name to get the played game name
 * @returns A list of objects {category, count}
 */
const getFavouriteGameData = (data) => {
  const favouriteGameData = new Map();

  data.forEach((d) => {
    const name = gameNameToCategory.get(d.name);
    if (favouriteGameData.has(name)) {
      favouriteGameData.set(name, favouriteGameData.get(name) + 1);
    } else {
      favouriteGameData.set(name, 1);
    }
  });

  const returnData = [];
  favouriteGameData.forEach((value, key) => {
    returnData.push({
      category: "TAG-ME " + key,
      count: value,
    });
  });
  console.log("favourite game data", returnData);
  return returnData;
};

/**
 * Finds the day streak.
 * Precondition:
 *  - The parameter days is an sorted array in ascending order
 *  - The item in the parameter days is in the format yyyy-mm-dd
 *  - All days are unique
 * @param {List[string]} days A list of days in string
 * @returns The day streak
 */
const getDayStreak = (days) => {
  if (days.length === 0) {
    return 0;
  }

  let curr = 1,
    output = 1,
    curr_max = 1;
  while (curr < days.length) {
    // Not same day
    if (
      new Date(days[curr]) - new Date(days[curr - 1]) ===
      60 * 60 * 24 * 1000
    ) {
      curr_max += 1;
    } else {
      output = Math.max(output, curr_max);
      curr_max = 1;
    }
    curr += 1;
  }
  return Math.max(output, curr_max);
};

// Wants to get the total time played, total hours played, games discovered, day streak data.
/**
 * Gets the summary card data
 * @param {Object} data List of objects d where we can access d.startTime, d.endTime, d.createdAt and d.name
 * @returns An object containing the info of the four summary cards
 */
const getSummaryCardData = (data) => {
  const totalTimePlayed = data.length;

  // Check for if visited game name
  const seen = new Set();

  // Stores different days that user played, in yyyy-mm-dd format
  const daySet = new Set();

  let totalMillisecondsPlayed = 0;
  data.forEach((d) => {
    totalMillisecondsPlayed += new Date(d.endTime) - new Date(d.startTime);
    seen.add(d.name);
    daySet.add(d.createdAt.split("T")[0]); // i.e. 2022-01-06T17:37:49.000Z to 2022-01-06
  });

  // Convert the daySet into an array, so no duplicate days and sort days
  const days = Array.from(daySet);
  days.sort();

  return {
    totalTimePlayed,
    totalHoursPlayed: (totalMillisecondsPlayed / (1000 * 60 * 60)).toFixed(1),
    gamesDiscovered: seen.size,
    dayStreak: getDayStreak(days),
  };
};

export async function noBodyPostData(url, method) {
  try {
    const res = await fetch(API_PREFIX + url, {
      method: method, // *GET, POST, PUT, DELETE, etc.
      mode: "cors", // no-cors, cors, *same-origin
      cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
      credentials: "same-origin", // include, *same-origin, omit
      headers: {
        "Content-Type": "application/json",
        Authorization: token,
        // 'Content-Type': 'application/x-www-form-urlencoded',
      },
      redirect: "follow", // manual, *follow, error
      referrer: "no-referrer", // no-referrer, *client
    });
    if (res.status === 401 && !res.url.includes("login")) {
      alert("Authentication failed, please login again.");
      localStorage.clear();
      window.location.reload();
    }
    const data = await res.json();
    return data;
  } catch (err) {
    console.log("err", err);
    console.error(err);
  }
}

/**
 * Get the game data related to participant number
 * @param {string} participantNumber The participant number
 * @param {string} ltcName: The LTC name
 * @returns Returns an object containing three fields:
 *    1. favouriteGameData: A list of objects containing the d
 *    2. summaryCardData: A list of objects containing the data for the games four summary card
 *    3. scoreArchievedData: A list of objects {day, points} where day is the date that user finished the game on and points is the number of points that this participant earned on this day
 */
export const fetchUserData = async (ltcName, participantNumber) => {
  try {
    const res = await noBodyPostData(
      `user-data/${participantNumber}?ltcName=${ltcName}`,
      "GET"
    );

    console.log("game data", res.data);
    return {
      favouriteGameData: getFavouriteGameData(res.data),
      summaryCardData: getSummaryCardData(res.data),
      scoreArchievedData: res.data.map((d) => {
        return {
          day: d.createdAt,
          points: d.finalScore,
        };
      }),
      premiumEndDate: res.premiumEndDate,
      isPremium: res.isPremium,
    };
  } catch (err) {
    console.error(err);
  }
};

/**
 * Convert category to game name i.e. again easy to TagMeAgainEasy
 * @param {string} category the category game
 * @return The game name
 */
const convertCategoryToGameName = (category) => {
  return `TagMe${category
    .split(" ")
    .map((item) => item.charAt(0).toUpperCase() + item.slice(1))
    .join("")}`;
};

export const fetchUsersData = async (ltcName, participantNumber, category) => {
  try {
    const res = await noBodyPostData(
      `users-data/${participantNumber}/${convertCategoryToGameName(
        category
      )}?ltcName=${ltcName}`,
      "GET"
    );
    console.log("res", res);
    return {
      userScoreData:
        res.data.userData !== undefined ? res.data.userData.finalScore : 0,
      scoreData: res.data.scoreData.map((d) => {
        if (d.participantNumber === participantNumber) {
          return {
            displayName: "You",
            finalScore: d.finalScore,
            participantNumber: "You",
          };
        } else {
          return d;
        }
      }),
      accuracy_reaction_data: res.data.accuracy_reaction_data.map((d) => {
        return {
          points: d.finalScore,
          participantNumber: d.participantNumber,
          rt: d.reactionTime,
          acc: d.accuracy,
          day: d.createdAt,
          // TODO: calculate the data
          rulesReached: Math.floor(Math.random() * 26),
          congruency: Math.floor(Math.random() * 2),
        };
      }),
    };
  } catch (err) {
    console.error(err);
  }
};

export const fetchReportData = async (ltcName, participantNumber) => {
  try {
    const res = await noBodyPostData(
      `report-data/${participantNumber}/?ltcName=${ltcName}`,
      "GET"
    );
    console.log("res", res);
    return res.data;
  } catch (err) {
    console.error(err);
  }
};

// Get info from all ltcs
export const fetchAllLtcInfoData = async () => {
  try {
    const res = await noBodyPostData(`ltc-info`, "GET");
    console.log(res.data);
    return res.data;
  } catch (err) {
    console.error(err);
  }
};

// Get info from only one ltc
export const fetchLtcInfoDataByName = async (ltcName) => {
  try {
    const res = await noBodyPostData(`ltc-info/${ltcName}`, "GET");
    console.log(res.data);
    return res.data;
  } catch (err) {
    console.error(err);
  }
};
