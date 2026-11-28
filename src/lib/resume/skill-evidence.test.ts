import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { hasEvidence, skillEvidence } from './skill-evidence.ts';

const jobs = [{ role: 'Intern', org: 'AMS', stack: ['Python', 'Splunk'] }];
const projects = [{ name: 'py-rag', url: 'u', stack: ['python', 'RAG'] }];
const posts = [{ title: 'T', url: '/t', tags: ['SIEM', 'Linux'] }];

describe('skillEvidence', () => {
  it('matches case-insensitively across jobs and projects', () => {
    const e = skillEvidence({ name: 'PYTHON' }, jobs, projects, posts);
    assert.deepEqual(e.jobs, [{ role: 'Intern', org: 'AMS' }]);
    assert.deepEqual(e.projects, [{ name: 'py-rag', url: 'u' }]);
    assert.equal(e.posts.length, 0);
  });
  it('matches aliases against post tags', () => {
    const e = skillEvidence({ name: 'Splunk', aliases: ['siem'] }, jobs, projects, posts);
    assert.equal(e.posts.length, 1);
    assert.ok(hasEvidence(e));
  });
  it('reports no evidence', () => {
    assert.ok(!hasEvidence(skillEvidence({ name: 'Go' }, jobs, projects, posts)));
  });
});
