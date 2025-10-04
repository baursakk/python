import { useEffect, useRef } from 'react'
import * as d3 from 'd3'

function GraphVisualization({ data }) {
  const svgRef = useRef()

  useEffect(() => {
    if (!data || !data.nodes || data.nodes.length === 0) return

    // Очищаем предыдущий граф
    d3.select(svgRef.current).selectAll('*').remove()

    const width = svgRef.current.clientWidth
    const height = 500

    const svg = d3.select(svgRef.current)
      .attr('width', width)
      .attr('height', height)

    // Создаем симуляцию
    const simulation = d3.forceSimulation(data.nodes)
      .force('link', d3.forceLink(data.edges).id(d => d.id).distance(100))
      .force('charge', d3.forceManyBody().strength(-300))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide().radius(40))

    // Рисуем линии (связи)
    const link = svg.append('g')
      .selectAll('line')
      .data(data.edges)
      .join('line')
      .attr('stroke', '#4b5563')
      .attr('stroke-width', 2)

    // Рисуем узлы
    const node = svg.append('g')
      .selectAll('g')
      .data(data.nodes)
      .join('g')
      .call(drag(simulation))

    // Круги для узлов
    node.append('circle')
      .attr('r', d => d.type === 'publication' ? 20 : 12)
      .attr('fill', d => d.type === 'publication' ? '#3b82f6' : '#10b981')
      .attr('stroke', '#1e293b')
      .attr('stroke-width', 2)

    // Текст для узлов
    node.append('text')
      .text(d => d.label)
      .attr('x', 0)
      .attr('y', d => d.type === 'publication' ? -25 : -18)
      .attr('text-anchor', 'middle')
      .attr('fill', '#e0e0e0')
      .attr('font-size', d => d.type === 'publication' ? '12px' : '10px')
      .attr('pointer-events', 'none')

    // Обновление позиций
    simulation.on('tick', () => {
      link
        .attr('x1', d => d.source.x)
        .attr('y1', d => d.source.y)
        .attr('x2', d => d.target.x)
        .attr('y2', d => d.target.y)

      node.attr('transform', d => `translate(${d.x},${d.y})`)
    })

    // Функция перетаскивания
    function drag(simulation) {
      function dragstarted(event) {
        if (!event.active) simulation.alphaTarget(0.3).restart()
        event.subject.fx = event.subject.x
        event.subject.fy = event.subject.y
      }

      function dragged(event) {
        event.subject.fx = event.x
        event.subject.fy = event.y
      }

      function dragended(event) {
        if (!event.active) simulation.alphaTarget(0)
        event.subject.fx = null
        event.subject.fy = null
      }

      return d3.drag()
        .on('start', dragstarted)
        .on('drag', dragged)
        .on('end', dragended)
    }

    return () => {
      simulation.stop()
    }
  }, [data])

  if (!data || !data.nodes || data.nodes.length === 0) {
    return (
      <div className="graph-container">
        <h2>Граф знаний</h2>
        <p style={{ color: '#9ca3af', textAlign: 'center', marginTop: '50px' }}>
          Граф не построен. Запустите обработку данных через API: POST /api/process
        </p>
      </div>
    )
  }

  return (
    <div className="graph-container">
      <h2>Граф знаний</h2>
      <div style={{ marginBottom: '15px', display: 'flex', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#3b82f6' }}></div>
          <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Публикация</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#10b981' }}></div>
          <span style={{ color: '#9ca3af', fontSize: '0.9rem' }}>Сущность</span>
        </div>
      </div>
      <svg ref={svgRef} className="graph-svg"></svg>
    </div>
  )
}

export default GraphVisualization
