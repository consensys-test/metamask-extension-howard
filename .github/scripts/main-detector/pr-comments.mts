/**
 * Reads and writes the performance test comment on a pull request. The
 * comment is the bot's own, found by its marker.
 */
import { ghApi } from '../shared/gh-api.mts';
import { COMMAND, isCommand } from './pr-request.mts';

// The author of comments made with the workflow's GITHUB_TOKEN. Only these are
// updated, so a pasted marker in someone else's comment is never overwritten.
const BOT = 'github-actions[bot]';

export type BotComment = { id: number; nodeId: string; body: string };

const parseComments = (text: string) =>
  text
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as BotComment);

/**
 * @param repository - owner/name.
 * @param pr - Pull request number.
 * @returns The newest performance test comment by the bot, if any.
 */
export function findBotComment(
  repository: string,
  pr: string,
): BotComment | undefined {
  const text = ghApi(`repos/${repository}/issues/${pr}/comments?per_page=100`, {
    paginate: true,
    jq: `.[] | select(.user.login == "${BOT}" and (.body | contains("<!-- performance-test "))) | {id, nodeId: .node_id, body}`,
  });
  return parseComments(text).at(-1);
}

/**
 * @param repository - owner/name.
 * @param pr - Pull request number.
 * @param beforeId - Only comments with a smaller id, so the current request is left alone.
 * @returns Earlier comments, by anyone, whose whole text is the command.
 */
export function findRequestComments(
  repository: string,
  pr: string,
  beforeId: number,
): BotComment[] {
  const text = ghApi(`repos/${repository}/issues/${pr}/comments?per_page=100`, {
    paginate: true,
    jq: `.[] | select(.id < ${beforeId} and (.body | startswith("${COMMAND}"))) | {id, nodeId: .node_id, body}`,
  });
  return parseComments(text).filter(({ body }) => isCommand(body));
}

export function postComment(
  repository: string,
  pr: string,
  body: string,
): void {
  ghApi(`repos/${repository}/issues/${pr}/comments`, {
    method: 'POST',
    body: { body },
  });
}

/**
 * Collapses a comment as outdated. It stays in the thread as a one-line
 * summary, so an old result cannot sit unseen behind "load more comments".
 *
 * @param nodeId - The comment's GraphQL node id.
 */
export function collapseComment(nodeId: string): void {
  ghApi('graphql', {
    method: 'POST',
    body: {
      query:
        'mutation($id: ID!) { minimizeComment(input: {subjectId: $id, classifier: OUTDATED}) { minimizedComment { isMinimized } } }',
      variables: { id: nodeId },
    },
  });
}

/**
 * Updates the bot's performance test comment, or creates it.
 *
 * @param repository - owner/name.
 * @param pr - Pull request number.
 * @param body - The new comment text.
 */
export function upsertComment(
  repository: string,
  pr: string,
  body: string,
): void {
  const existing = findBotComment(repository, pr);
  if (existing) {
    ghApi(`repos/${repository}/issues/comments/${existing.id}`, {
      method: 'PATCH',
      body: { body },
    });
  } else {
    postComment(repository, pr, body);
  }
}

export function react(
  repository: string,
  commentId: string,
  content: string,
): void {
  ghApi(`repos/${repository}/issues/comments/${commentId}/reactions`, {
    method: 'POST',
    body: { content },
  });
}
