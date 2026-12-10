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
  it('matches certificate titles on whole words only', () => {
    const certs = [
      { title: 'Learn Go', issuer: 'Boot.dev', verify: 'v' },
      { title: 'Google Cybersecurity Professional Certificate', issuer: 'Coursera' },
      { title: 'Learn Pub/Sub in RabbitMQ and Go', issuer: 'Boot.dev' },
    ];
    const e = skillEvidence({ name: 'Go' }, [], [], [], certs);
    assert.deepEqual(
      e.certs.map((c) => c.title),
      ['Learn Go', 'Learn Pub/Sub in RabbitMQ and Go'],
    );
    assert.ok(hasEvidence(e));
    assert.equal(skillEvidence({ name: 'Next.js' }, [], [], [], [{ title: 'Learn Nextxjs', issuer: 'x' }]).certs.length, 0);
  });
  it('reports no evidence', () => {
    assert.ok(!hasEvidence(skillEvidence({ name: 'Go' }, jobs, projects, posts)));
  });
});
