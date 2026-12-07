import { jsonLines } from './cli.mts';
import { auditIssueFilter } from './audit-autofix.mts';
import { ghApi } from './gh-api.mts';

/** The open audit bot issues of `repo`, each mapped by the jq `projection`. */
export function fetchAuditIssues<Shape>(
  repo: string,
  projection: string,
): Shape[] {
  return jsonLines<Shape>(
    ghApi(`/repos/${repo}/issues?state=open&per_page=100`, {
      paginate: true,
      jq: auditIssueFilter(`${projection} | tojson`),
    }),
  );
}

export function openAuditIssueNumbers(repo: string): Set<number> {
  return new Set(fetchAuditIssues<number>(repo, '.number'));
}
