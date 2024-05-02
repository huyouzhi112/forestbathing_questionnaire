const FAV_VIDEOS_USER_DATA = [];

const generateFavVideosUserData = (
  userId,
  favouriteVideoName,
  timePlayed
) => {
  return {
    userId,
    favouriteVideoName,
    timePlayed
  };
};

FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("Q567890yz", "Paris 1", 97));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("J567890kl", "San Francisco 1", 82));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("P456789wx", "Sphinx 1", 81));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("K678901mn", "Queen Street 2", 78));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("L789012op", "Amusement Park", 74));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("M890123qr", "Sphinx 2", 71));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("O345678uv", "Queen Street 1", 64));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("R678901ab", "Paris 2", 64));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("N234567st", "San Francisco 2", 58));
FAV_VIDEOS_USER_DATA.push(generateFavVideosUserData("E123459ds", "UBC", 56));

export default FAV_VIDEOS_USER_DATA;