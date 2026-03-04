import type { ResumeData, JDAnalysis } from '../types/state'

export function getResumeAlignment(
  resumeData: ResumeData | null,
  jdAnalysis: JDAnalysis | null
): { matched: string[]; missing: string[] } {
  if (!resumeData || !jdAnalysis || jdAnalysis.extractedSkills.length === 0) {
    return { matched: [], missing: jdAnalysis?.extractedSkills ?? [] }
  }
  const resumeSkills = resumeData.skills.map((s) => s.toLowerCase())
  const matched: string[] = []
  const missing: string[] = []
  for (const sk of jdAnalysis.extractedSkills) {
    const lower = sk.toLowerCase()
    const has = resumeSkills.some(
      (r) => r.includes(lower) || lower.includes(r)
    )
    if (has) matched.push(sk)
    else missing.push(sk)
  }
  return { matched, missing }
}
