/** Copy a public URL, with a fallback for browsers without Clipboard API. */
export async function copyLink(value: string): Promise<boolean> {
	if (!value) return false
	try {
		await navigator.clipboard.writeText(value)
		return true
	} catch {
		const previous = document.activeElement
		const field = document.createElement('textarea')
		field.value = value
		field.readOnly = true
		field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none;font-size:16px'
		const modal = document.querySelector('dialog[open]')
		;(modal ?? document.body).append(field)
		try {
			field.focus()
			field.select()
			field.setSelectionRange(0, field.value.length)
			return document.execCommand('copy')
		} catch {
			return false
		} finally {
			field.remove()
			if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
		}
	}
}
