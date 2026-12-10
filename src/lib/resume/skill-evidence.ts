export interface SkillInput {
  name: string;
  aliases?: string[];
}
export interface PostTags {
  title: string;
  url: string;
  tags: string[];
}
export interface SkillEvidence {
  jobs: { role: string; org: string }[];
  projects: { name: string; url?: string }[];
  posts: { title: string; url: string }[];
  certs: { title: string; issuer: string; verify?: string }[];
}

const norm = (s: string) => s.trim().toLowerCase();
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Match a skill (name + aliases) against job/project stacks and post tags, case-insensitively. */
export function skillEvidence(
  skill: SkillInput,
  jobs: { role: string; org: string; stack: string[] }[],
  projects: { name: string; url?: string; stack: string[] }[],
  posts: PostTags[],
  certs: { title: string; issuer: string; verify?: string }[] = [],
): SkillEvidence {
  const keys = new Set([skill.name, ...(skill.aliases ?? [])].map(norm));
  const hit = (xs: string[]) => xs.some((x) => keys.has(norm(x)));
  return {
    jobs: jobs.filter((j) => hit(j.stack)).map(({ role, org }) => ({ role, org })),
    projects: projects.filter((p) => hit(p.stack)).map(({ name, url }) => ({ name, url })),
    posts: posts.filter((p) => hit(p.tags)).map(({ title, url }) => ({ title, url })),
    // Certs have no stack, so match a key as a whole word in the title ("Go" hits "Learn Go", not "Google").
    certs: certs
      .filter((c) => [...keys].some((k) => new RegExp(`(^|[^a-z0-9])${escapeRe(k)}($|[^a-z0-9])`).test(norm(c.title))))
      .map(({ title, issuer, verify }) => ({ title, issuer, verify })),
  };
}

export const hasEvidence = (e: SkillEvidence) => e.jobs.length + e.projects.length + e.posts.length + e.certs.length > 0;
