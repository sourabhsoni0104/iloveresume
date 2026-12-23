import { useEffect } from 'react'

/** The browser names the PDF after the page, so the title carries the person's name. */
export function usePageTitle(resume) {
  useEffect(() => {
    if (!resume) return
    document.title = `${resume.personal_info.full_name || resume.title} résumé`
    return () => { document.title = 'ILoveResume' }
  }, [resume])
}
