const HOURLY_FAV_VIDEOS = [];

const generateFavVideosGraphData = (favouriteVideoName, timePlayed) => {
  return {
    favouriteVideoName,
    timePlayed,
  };
};

HOURLY_FAV_VIDEOS.push(generateFavVideosGraphData("Queen Street 1", 64));
HOURLY_FAV_VIDEOS.push(generateFavVideosGraphData("Paris 2", 64));
HOURLY_FAV_VIDEOS.push(generateFavVideosGraphData("San Francisco 2", 58));
HOURLY_FAV_VIDEOS.push(generateFavVideosGraphData("UBC", 56));

export default HOURLY_FAV_VIDEOS;
