import React, { useState, useEffect } from 'react';
import TeamGalaxy from './components/TeamGalaxy';
import RosterTree from './components/RosterTree';
import './App.css';

function App() {
  const [teams, setTeams] = useState([]);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [roster, setRoster] = useState(null);

  useEffect(() => {
    fetchTeams();
  }, []);

  const fetchTeams = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/teams');
      const data = await response.json();
      setTeams(data);
    } catch (error) {
      console.error('Error fetching teams:', error);
    }
  };

  const handleTeamClick = async (team) => {
    // Always update the selected team immediately for smooth animations
    setSelectedTeam(team);
    try {
      const response = await fetch(`http://localhost:5000/api/teams/${team.id}/roster`);
      const rosterData = await response.json();
      setRoster(rosterData);
    } catch (error) {
      console.error('Error fetching roster:', error);
    }
  };

  const handleBackToGalaxy = () => {
    setSelectedTeam(null);
    setRoster(null);
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>Baseball World</h1>
        {selectedTeam && (
          <button onClick={handleBackToGalaxy} className="back-button">
            Back to Galaxy
          </button>
        )}
      </header>
      
      <main className="app-main">
        <TeamGalaxy 
          teams={teams} 
          onTeamClick={handleTeamClick} 
          selectedTeam={selectedTeam}
          roster={roster}
        />
      </main>
    </div>
  );
}

export default App;