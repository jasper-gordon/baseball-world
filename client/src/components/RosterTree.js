import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

const RosterTree = ({ roster }) => {
  const svgRef = useRef();

  useEffect(() => {
    if (!roster) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = window.innerWidth;
    const height = 500;
    svg.attr('width', width).attr('height', height);

    // Create hierarchical data
    const data = {
      name: "Team Roster",
      children: [
        {
          name: "Pitchers",
          children: [
            {
              name: "Starters",
              children: roster.pitchers.filter(p => p.type === 'starter').map(p => ({ name: p.name }))
            },
            {
              name: "Relievers", 
              children: roster.pitchers.filter(p => p.type === 'reliever').map(p => ({ name: p.name }))
            }
          ]
        },
        {
          name: "Hitters",
          children: [
            {
              name: "Infielders",
              children: roster.hitters.filter(p => p.type === 'infielder').map(p => ({ name: p.name }))
            },
            {
              name: "Outfielders",
              children: roster.hitters.filter(p => p.type === 'outfielder').map(p => ({ name: p.name }))
            }
          ]
        }
      ]
    };

    const root = d3.hierarchy(data);
    const treeLayout = d3.tree().size([width - 100, height - 100]);
    treeLayout(root);

    const g = svg.append('g').attr('transform', 'translate(50, 50)');

    // Links
    g.selectAll('.link')
      .data(root.links())
      .enter()
      .append('path')
      .attr('class', 'link')
      .attr('d', d3.linkHorizontal()
        .x(d => d.y)
        .y(d => d.x))
      .attr('fill', 'none')
      .attr('stroke', '#ccc')
      .attr('stroke-width', 2);

    // Nodes with animation
    const nodes = g.selectAll('.node')
      .data(root.descendants())
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.y},${d.x})`)
      .style('opacity', 0);

    nodes.append('circle')
      .attr('r', 0)
      .attr('fill', d => d.children ? '#69b3a2' : '#404080')
      .transition()
      .duration(800)
      .delay((d, i) => i * 100)
      .attr('r', d => d.children ? 8 : 5);

    nodes.append('text')
      .attr('dy', '.35em')
      .attr('x', d => d.children ? -13 : 13)
      .style('text-anchor', d => d.children ? 'end' : 'start')
      .attr('font-size', '12px')
      .text(d => d.data.name)
      .style('opacity', 0)
      .transition()
      .duration(600)
      .delay((d, i) => i * 100 + 200)
      .style('opacity', 1);

    // Animate node appearance
    nodes.transition()
      .duration(600)
      .delay((d, i) => i * 100)
      .style('opacity', 1);

  }, [roster]);

  return (
    <div className="roster-tree">
      <svg ref={svgRef}></svg>
    </div>
  );
};

export default RosterTree;