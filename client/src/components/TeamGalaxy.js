import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const TeamGalaxy = ({ teams, onTeamClick, selectedTeam, roster }) => {
  const svgRef = useRef();
  const previousSelectedTeam = useRef(null);

  useEffect(() => {
    if (!teams.length) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = window.innerWidth;
    const height = window.innerHeight - 100;

    svg.attr('width', width).attr('height', height);

    // Create container for zoomable content
    const container = svg.append('g');

    // Add zoom behavior
    const zoom = d3.zoom()
      .scaleExtent([0.5, 3])
      .on('zoom', (event) => {
        container.attr('transform', event.transform);
      });

    svg.call(zoom);

    // Initialize teams with fixed positions to avoid jumping
    teams.forEach((team, i) => {
      const angle = (i / teams.length) * 2 * Math.PI;
      const radius = Math.min(width, height) * 0.25;
      team.x = width / 2 + Math.cos(angle) * radius;
      team.y = height / 2 + Math.sin(angle) * radius;
    });

    // Light simulation for gentle movement
    const simulation = d3.forceSimulation(teams)
      .force('charge', d3.forceManyBody().strength(-30))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(35))
      .alpha(0.3);

    const nodes = container.selectAll('g')
      .data(teams)
      .enter()
      .append('g')
      .attr('class', 'team-node')
      .style('cursor', 'pointer');

    if (!selectedTeam) {
      nodes.call(d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended));
    }

    const circles = nodes.append('circle')
      .attr('r', 20)
      .attr('fill', d => d.division.includes('AL') ? '#4a90e2' : '#f5a623')
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    nodes.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '.35em')
      .attr('font-size', '9px')
      .attr('fill', 'white')
      .attr('font-weight', 'bold')
      .text(d => d.id);

    // Position nodes initially
    nodes.attr('transform', d => `translate(${d.x},${d.y})`);

    // Stop simulation when team is selected
    if (selectedTeam) {
      simulation.stop();
    }

    // Set up click handlers and initial state
    if (selectedTeam) {
      // Position teams in selection layout
      nodes.each(function(d) {
        const node = d3.select(this);
        if (d.id === selectedTeam.id) {
          // Clear all glows first, then apply to selected
          nodes.selectAll('circle')
            .attr('stroke', '#fff')
            .attr('stroke-width', 2)
            .style('filter', null);
          
          node.select('circle')
            .attr('stroke', '#ffff00')
            .attr('stroke-width', 4)
            .style('filter', 'drop-shadow(0 0 10px #ffff00)');
          node.style('opacity', 1)
            .attr('transform', `translate(${width / 2}, 80)`);
        } else {
          const otherTeams = teams.filter(t => t.id !== selectedTeam.id);
          const index = otherTeams.findIndex(t => t.id === d.id);
          const row = Math.floor(index / 2);
          const col = index % 2;
          const x = 50 + col * 70;
          const y = 120 + row * 50;
          
          node.style('opacity', 0.4)
            .attr('transform', `translate(${x}, ${y})`)
            .on('click', (event, clickedTeam) => {
              event.stopPropagation();
              onTeamClick(clickedTeam);
            });
        }
      });
      
      // Always draw tree when team is selected and roster exists
      if (roster) {
        // Remove any existing tree first
        container.selectAll('g').filter(function() {
          return d3.select(this).selectAll('.link').size() > 0;
        }).remove();
        
        drawRosterTree(container, selectedTeam, roster, width, height);
      }
    } else {
      // No team selected - normal galaxy view
      // Clear all glows
      nodes.selectAll('circle')
        .attr('stroke', '#fff')
        .attr('stroke-width', 2)
        .style('filter', null);
      
      nodes.style('opacity', 1)
        .on('click', (event, d) => {
          onTeamClick(d);
        });
      
      svg.transition()
        .duration(1000)
        .call(zoom.transform, d3.zoomIdentity.scale(0.8));
    }
    
    // Update previous selection reference
    previousSelectedTeam.current = selectedTeam?.id || null;

    simulation.on('tick', () => {
      if (!selectedTeam) {
        nodes.attr('transform', d => `translate(${d.x},${d.y})`);
      }
    });

    function dragstarted(event, d) {
      if (!event.active) simulation.alphaTarget(0.3).restart();
      d.fx = d.x;
      d.fy = d.y;
    }

    function dragged(event, d) {
      d.fx = event.x;
      d.fy = event.y;
    }

    function dragended(event, d) {
      if (!event.active) simulation.alphaTarget(0);
      d.fx = null;
      d.fy = null;
    }

  }, [teams, onTeamClick, selectedTeam, roster]);

  // Function to retract roster tree with reverse animation
  const retractRosterTree = (container) => {
    const treeGroup = container.select('g').selectAll('g').filter(function() {
      return d3.select(this).selectAll('.link').size() > 0 || d3.select(this).selectAll('.node').size() > 0;
    });
    
    // Fade out text first
    treeGroup.selectAll('.node text')
      .transition()
      .duration(300)
      .style('opacity', 0);
    
    // Shrink circles
    treeGroup.selectAll('.node circle')
      .transition()
      .duration(400)
      .delay(200)
      .attr('r', 0);
    
    // Retract branches
    treeGroup.selectAll('.link')
      .transition()
      .duration(600)
      .delay(400)
      .attr('stroke-dashoffset', function() { return this.getTotalLength(); });
    
    // Remove tree group after animation
    setTimeout(() => {
      treeGroup.remove();
    }, 1000);
  };

  // Function to draw animated roster tree
  const drawRosterTree = (container, team, roster, width, height) => {
    const treeData = {
      name: team.name,
      children: [
        {
          name: "Pitchers",
          children: [
            { name: "Starters", children: roster.pitchers.filter(p => p.type === 'starter').map(p => ({ name: p.name })) },
            { name: "Relievers", children: roster.pitchers.filter(p => p.type === 'reliever').map(p => ({ name: p.name })) }
          ]
        },
        {
          name: "Hitters", 
          children: [
            { name: "Infielders", children: roster.hitters.filter(p => p.type === 'infielder').map(p => ({ name: p.name })) },
            { name: "Outfielders", children: roster.hitters.filter(p => p.type === 'outfielder').map(p => ({ name: p.name })) }
          ]
        }
      ]
    };

    const root = d3.hierarchy(treeData);
    const treeLayout = d3.tree().size([400, 300]);
    treeLayout(root);

    const treeGroup = container.append('g')
      .attr('transform', `translate(${width/2 - 200}, 150)`);

    // Animate branches growing
    const links = treeGroup.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkVertical()
        .x(d => d.x)
        .y(d => d.y))
      .attr('fill', 'none')
      .attr('stroke', '#69b3a2')
      .attr('stroke-width', 2)
      .attr('stroke-dasharray', function() { return this.getTotalLength(); })
      .attr('stroke-dashoffset', function() { return this.getTotalLength(); })
      .transition()
      .duration(1500)
      .delay((d, i) => i * 200)
      .attr('stroke-dashoffset', 0);

    // Animate nodes appearing
    const nodes = treeGroup.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('opacity', 0);

    nodes.append('circle')
      .attr('r', 0)
      .attr('fill', d => d.children ? '#69b3a2' : '#4a90e2')
      .transition()
      .duration(600)
      .delay((d, i) => i * 150 + 800)
      .attr('r', d => d.children ? 6 : 4);

    nodes.append('text')
      .attr('dy', '.35em')
      .attr('x', d => d.children ? -10 : 10)
      .style('text-anchor', d => d.children ? 'end' : 'start')
      .attr('font-size', d => d.children ? '12px' : '10px')
      .attr('fill', 'white')
      .text(d => d.data.name)
      .style('opacity', 0)
      .transition()
      .duration(600)
      .delay((d, i) => i * 150 + 1000)
      .style('opacity', 1);

    nodes.transition()
      .duration(600)
      .delay((d, i) => i * 150 + 800)
      .style('opacity', 1);
  };

  return (
    <div className="team-galaxy">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default TeamGalaxy;