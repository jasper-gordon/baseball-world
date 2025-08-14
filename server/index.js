const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// MLB Teams data (static for now)
const mlbTeams = [
  { id: 'LAA', name: 'Los Angeles Angels', division: 'AL West' },
  { id: 'HOU', name: 'Houston Astros', division: 'AL West' },
  { id: 'OAK', name: 'Oakland Athletics', division: 'AL West' },
  { id: 'SEA', name: 'Seattle Mariners', division: 'AL West' },
  { id: 'TEX', name: 'Texas Rangers', division: 'AL West' },
  { id: 'CHW', name: 'Chicago White Sox', division: 'AL Central' },
  { id: 'CLE', name: 'Cleveland Guardians', division: 'AL Central' },
  { id: 'DET', name: 'Detroit Tigers', division: 'AL Central' },
  { id: 'KC', name: 'Kansas City Royals', division: 'AL Central' },
  { id: 'MIN', name: 'Minnesota Twins', division: 'AL Central' },
  { id: 'BAL', name: 'Baltimore Orioles', division: 'AL East' },
  { id: 'BOS', name: 'Boston Red Sox', division: 'AL East' },
  { id: 'NYY', name: 'New York Yankees', division: 'AL East' },
  { id: 'TB', name: 'Tampa Bay Rays', division: 'AL East' },
  { id: 'TOR', name: 'Toronto Blue Jays', division: 'AL East' },
  { id: 'ARI', name: 'Arizona Diamondbacks', division: 'NL West' },
  { id: 'COL', name: 'Colorado Rockies', division: 'NL West' },
  { id: 'LAD', name: 'Los Angeles Dodgers', division: 'NL West' },
  { id: 'SD', name: 'San Diego Padres', division: 'NL West' },
  { id: 'SF', name: 'San Francisco Giants', division: 'NL West' },
  { id: 'CHC', name: 'Chicago Cubs', division: 'NL Central' },
  { id: 'CIN', name: 'Cincinnati Reds', division: 'NL Central' },
  { id: 'MIL', name: 'Milwaukee Brewers', division: 'NL Central' },
  { id: 'PIT', name: 'Pittsburgh Pirates', division: 'NL Central' },
  { id: 'STL', name: 'St. Louis Cardinals', division: 'NL Central' },
  { id: 'ATL', name: 'Atlanta Braves', division: 'NL East' },
  { id: 'MIA', name: 'Miami Marlins', division: 'NL East' },
  { id: 'NYM', name: 'New York Mets', division: 'NL East' },
  { id: 'PHI', name: 'Philadelphia Phillies', division: 'NL East' },
  { id: 'WSH', name: 'Washington Nationals', division: 'NL East' }
];

// Sample roster data for demonstration
const sampleRoster = {
  pitchers: [
    { name: 'Gerrit Cole', position: 'SP', type: 'starter' },
    { name: 'Nestor Cortes', position: 'SP', type: 'starter' },
    { name: 'Clay Holmes', position: 'RP', type: 'reliever' },
    { name: 'Michael King', position: 'RP', type: 'reliever' }
  ],
  hitters: [
    { name: 'Aaron Judge', position: 'OF', type: 'outfielder' },
    { name: 'Gleyber Torres', position: '2B', type: 'infielder' },
    { name: 'Anthony Rizzo', position: '1B', type: 'infielder' },
    { name: 'Giancarlo Stanton', position: 'DH', type: 'outfielder' }
  ]
};

// Routes
app.get('/api/teams', (req, res) => {
  res.json(mlbTeams);
});

app.get('/api/teams/:teamId/roster', (req, res) => {
  // For now, return sample data for any team
  res.json(sampleRoster);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});