const WEEKLY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed) => {
  return {
    favouriteVideoName,
    timePlayed,
  };
};

WEEKLY_FAV_VIDEOS.push(generateFavVideosGraphData("Amusement Park", 74));
WEEKLY_FAV_VIDEOS.push(generateFavVideosGraphData("Sphinx 2", 71));
WEEKLY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 1", 64));
WEEKLY_FAV_VIDEOS.push(generateFavVideosGraphData("Paris 2", 64));

export default WEEKLY_FAV_VIDEOS;
