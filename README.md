# Baseball World

Interactive MLB team and player relationship explorer with force-directed galaxy visualization.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm run install-all
   ```

2. **Start development servers:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:5000

## Current Features

- **Team Galaxy**: 30 MLB teams displayed as interactive orbs with force-directed physics
- **Roster Tree**: Click any team to see roster organized as pitchers/hitters hierarchy
- **Smooth Animations**: D3.js powered transitions and interactions

## Project Structure

```
Baseball World/
├── client/          # React frontend with D3 visualizations
├── server/          # Express API backend
└── package.json     # Root scripts for running both servers
```

## Next Steps

- Add real MLB API integration
- Implement player transaction trees
- Add team filters and stats
- Historical data integration