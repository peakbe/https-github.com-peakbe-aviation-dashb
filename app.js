const select = document.getElementById("airportSelect");
const weatherDiv = document.getElementById("weather");
const runwayDiv = document.getElementById("runway");

function updateUTC() {
  document.getElementById("utcTime").innerText =
    new Date().toUTCString().slice(17,25) + "Z";
}
setInterval(updateUTC,1000);
updateUTC();

const map = L.map("map").setView(AIRPORTS.EBCI.center, 11);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(map);

function loadSonometers(icao){
  map.eachLayer(l => l instanceof L.CircleMarker && map.removeLayer(l));
  SONOMETERS.filter(s=>s.airport===icao).forEach(s=>{
    L.circleMarker([s.lat,s.lon],{radius:6,color:"#00ffcc"})
      .addTo(map).bindPopup(s.id);
  });
}

function activeRunway(wind, runways){
  return runways.reduce((a,b)=>
    Math.abs(wind-b)<Math.abs(wind-a)?b:a);
}

async function loadWeather(icao){
  weatherDiv.innerHTML="Chargement METAR…";
  try{
    const r=await fetch(`https://avwx.rest/api/metar/${icao}?format=json`);
    const d=await r.json();
    const wind=d.wind_direction?.value||0;
    const rwy=activeRunway(wind,AIRPORTS[icao].runways);
    weatherDiv.innerHTML=`🌬️ Vent ${wind}° / ${d.wind_speed?.value||0} kt<br>
    🌡️ Temp ${d.temperature?.value||0}°C<br>
    👁️ Vis ${d.visibility?.value||""}`;
    runwayDiv.innerHTML=`🛬 Piste active: ${rwy}`;
  }catch(e){
    weatherDiv.innerHTML="Erreur météo";
  }
}

function loadAirport(){
  const icao=select.value;
  map.setView(AIRPORTS[icao].center,11);
  loadSonometers(icao);
  loadWeather(icao);
}

select.addEventListener("change",loadAirport);
loadAirport();
setInterval(loadAirport,60000);
