import projects from './projects.json'
import type { Language } from '../utils/i18n'

export type ProjectCollection = 'featured' | 'more'

/** ProjectCard にそのまま渡せる形に、表示言語を解決した制作物データ */
export interface ProjectCardData {
	id: string
	collection: ProjectCollection
	heading: string
	subheading: string
	subheadingShort?: string
	altText: string
	href?: string
	target?: '_blank'
	as: 'a' | 'div'
}

export function getProjects(lang: Language): ProjectCardData[] {
	return projects.map((p) => {
		const text = p[lang]
		return {
			id: p.id,
			collection: p.collection as ProjectCollection,
			heading: text.heading,
			subheading: text.subheading,
			subheadingShort: 'subheadingShort' in text ? text.subheadingShort : undefined,
			altText: text.heading,
			// 公開URLの無い制作物はリンクにしない
			...(p.url ? { href: p.url, target: '_blank' as const, as: 'a' as const } : { as: 'div' as const })
		}
	})
}
