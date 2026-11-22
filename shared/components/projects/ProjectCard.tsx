import Link from 'next/link'
import type { Project } from '../../data/projects'

interface ProjectCardProps {
  project: Project
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const isNovel = project.slug === 'quantum-vibration-novel'
  const statusColors = {
    active: 'bg-green-500/20 text-green-400 border-green-500/30',
    development: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    archived: 'bg-gray-500/20 text-gray-400 border-gray-500/30'
  }

  return (
    <div data-project={project.slug} className={`bg-gray-800/50 ${isNovel ? 'font-sans' : ''} rounded-xl p-6 border border-gray-700 h-full min-w-0 flex flex-col hover:border-blue-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-blue-500/10`}>
      <div className="flex justify-between items-start gap-3 mb-4">
        <div>
          <h3 className="text-2xl font-bold mb-2">{project.title}</h3>
          <p className="text-gray-400 text-sm">{project.subtitle}</p>
        </div>
        <span className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium border ${statusColors[project.status]}`}>
          {project.status}
        </span>
      </div>

      {project.executiveSummary && (
        <p className="text-gray-300 mb-4 leading-relaxed">{project.executiveSummary}</p>
      )}

      {project.metrics && (
        <div className="grid grid-cols-3 gap-4 mb-4">
          {project.metrics.map((metric, index) => (
            <div key={index} className="text-center">
              <div className="text-xl font-bold text-blue-400 min-h-14 flex items-center justify-center [overflow-wrap:anywhere]">{metric.value}</div>
              <div className="text-xs text-gray-500">{metric.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 mt-auto pt-5 mb-5 min-h-[88px]">
        {project.tech.slice(0, 4).map((tech, index) => (
          <span
            key={index}
            className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-full text-xs font-medium"
          >
            {tech}
          </span>
        ))}
        {project.id === 'spatial-vibration-1' && (
          <a
            href="https://doi.org/10.5281/zenodo.21206843"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 bg-[#10b981] hover:bg-[#059669] text-white rounded-lg transition-colors font-mono font-bold text-xs flex items-center justify-center gap-1 shadow-md shadow-emerald-500/10"
            title="Zenodo DOI로 연구 및 시뮬레이터 확인"
          >
            DOI
          </a>
        )}
        {project.tech.length > 4 && (
          <span className="px-3 py-1 text-gray-500 text-xs">+{project.tech.length - 4} more</span>
        )}
      </div>

      <div data-project-actions className="grid gap-2 items-stretch" style={{gridTemplateColumns: 'minmax(0, 1fr) 44px'}}>
        <Link
          href={project.slug === 'ppt-converter' ? (project.path || '/tools/ppt-converter') : `/projects/${project.slug}`}
          className="h-11 min-w-0 flex items-center justify-center gap-2 px-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors text-white font-medium"
        >
          <span>자세히 보기</span><span aria-hidden="true" className="w-4 text-center">→</span>
        </Link>
        {project.path && (
          <Link
            href={project.path}
            target={project.path.startsWith('http') ? '_blank' : undefined}
            rel={project.path.startsWith('http') ? 'noopener noreferrer' : undefined}
            aria-label={`${project.title} 열기`} title={`${project.title} 열기`}
            className="h-11 w-11 flex items-center justify-center bg-green-600 hover:bg-green-700 rounded-lg transition-colors text-white font-medium"
          >
            <span aria-hidden="true" className="w-4 text-center">▶</span>
          </Link>
        )}
      </div>
    </div>
  )
}
