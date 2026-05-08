// Hide loader after page loads
window.onload = function(){
    document.getElementById("loader").style.display = "none";
};

// Initialize map
const map = L.map('map').setView([20,0],2);

// Tile Layer
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
    attribution:'© OpenStreetMap contributors'
}).addTo(map);

// Country data
const countries = [

{
    name:"India",
    capital:"New Delhi",
    continent:"Asia",
    population:1430000000,
    coords:[20.5937,78.9629]
},

{
    name:"China",
    capital:"Beijing",
    continent:"Asia",
    population:1410000000,
    coords:[35.8617,104.1954]
},

{
    name:"United States",
    capital:"Washington D.C.",
    continent:"North America",
    population:339000000,
    coords:[37.0902,-95.7129]
},

{
    name:"Brazil",
    capital:"Brasilia",
    continent:"South America",
    population:203000000,
    coords:[-14.2350,-51.9253]
},

{
    name:"Russia",
    capital:"Moscow",
    continent:"Europe",
    population:144000000,
    coords:[61.5240,105.3188]
},

{
    name:"Indonesia",
    capital:"Jakarta",
    continent:"Asia",
    population:277000000,
    coords:[-0.7893,113.9213]
},

{
    name:"Pakistan",
    capital:"Islamabad",
    continent:"Asia",
    population:240000000,
    coords:[30.3753,69.3451]
}

];

// Store markers
const markers = [];

// Marker colors based on population
function getColor(population){

    if(population > 1000000000){
        return "red";
    }

    else if(population > 200000000){
        return "orange";
    }

    else{
        return "green";
    }
}

// Add markers
countries.forEach(country => {

    const marker = L.circleMarker(country.coords,{

        radius:10,
        color:getColor(country.population),
        fillOpacity:0.8

    }).addTo(map);

    marker.bindTooltip(country.name);

    marker.bindPopup(`

        <div style="font-family:Arial; min-width:200px;">

            <h2>${country.name}</h2>

            <p><strong>Capital:</strong> ${country.capital}</p>

            <p><strong>Continent:</strong> ${country.continent}</p>

            <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>

        </div>

    `);

    markers.push({
        marker,
        country
    });

});

// Search function
function searchCountry(){

    const input = document.getElementById("searchInput")
    .value
    .toLowerCase();

    const found = markers.find(item =>
        item.country.name.toLowerCase() === input
    );

    if(found){

        map.setView(found.country.coords,5);

        found.marker.openPopup();
    }

    else{

        alert("Country not found");
    }
}