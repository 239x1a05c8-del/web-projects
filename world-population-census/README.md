# Premium World Population Census Visualization

A fully interactive world population census web application built with HTML, CSS, JavaScript, and Leaflet.js.

## Features

- **Interactive World Map**: Full zoom and pan functionality using Leaflet.js and OpenStreetMap tiles
- **Population Data**: Hardcoded census data for 15 major countries
- **Clickable Markers**: Color-coded markers based on population size (small, medium, large)
- **Hover Tooltips**: Quick country name display on hover
- **Detailed Popups**: Country information including name, population, capital, and continent
- **Search Functionality**: Real-time search with automatic zoom to selected countries
- **Population Legend**: Visual legend showing population ranges
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Premium UI**: Glassmorphism effects, smooth animations, and modern design
- **Loading Animation**: Smooth loading screen that disappears after map initialization

## Technologies Used

- HTML5
- CSS3 (with modern features like backdrop-filter for glassmorphism)
- JavaScript (ES6+)
- Leaflet.js for map functionality
- OpenStreetMap for map tiles

## File Structure

```
world-population-census/
├── index.html      # Main HTML structure
├── style.css       # Styling and responsive design
├── script.js       # JavaScript logic for map and interactions
└── README.md       # This file
```

## How to Run

1. Open `index.html` in a modern web browser
2. The application will load with a brief loading animation
3. Interact with the map by zooming, panning, clicking markers, and using the search

## Browser Support

- Chrome 76+
- Firefox 70+
- Safari 12+
- Edge 79+

## Features in Detail

### Map Controls
- Zoom in/out buttons
- Pan by dragging
- Mouse wheel zoom

### Markers
- Small population (&lt; 100M): Green
- Medium population (100M - 500M): Orange
- Large population (&gt; 500M): Red

### Search
- Type country names to filter markers
- Automatically zooms to single results
- Clear button to reset search

### Responsive Design
- Desktop: Side-by-side layout
- Tablet/Mobile: Stacked layout
- Optimized touch interactions

## Data Source

Population data is hardcoded for demonstration purposes. In a real application, this would be fetched from a reliable API or database.

## Customization

The application can be easily customized by:
- Modifying the `countries` array in `script.js`
- Adjusting colors in CSS custom properties
- Changing the map center and zoom levels
- Adding more countries or data fields