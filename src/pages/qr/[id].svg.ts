import type { APIRoute } from 'astro'
import projects from '../../data/projects.json'
import manifest from '../../data/project-qr.generated.json'

type Qr = { url: string; size: number; path: string }
const codes: Record<string, Qr> = manifest

export function getStaticPaths() {
	const linked = projects.filter(p => p.url)
	if (Object.keys(codes).length !== linked.length || linked.some(p => codes[p.id]?.url !== p.url)) {
		throw new Error('Project QR codes are stale. Run python scripts/generate-project-qr.py.')
	}
	return linked.map(p => ({ params: { id: p.id }, props: { qr: codes[p.id] } }))
}

export const GET: APIRoute = ({ props }) => {
	const qr = props.qr as Qr
	return new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${qr.size} ${qr.size}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path d="${qr.path}" fill="black"/></svg>`, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } })
}
