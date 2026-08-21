import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ErrorHighlight, IssueLegend, type IssueCategory } from "@/components/practice/error-highlight";

export interface SentenceIssueLike {
  span: string;
  category: IssueCategory;
  problem?: string;
  suggestion?: string;
}

interface Segment {
  text: string;
  issue?: SentenceIssueLike;
}

function buildSegments(transcript: string, issues: SentenceIssueLike[]): Segment[] {
  type Match = { start: number; end: number; issue: SentenceIssueLike };
  const matches: Match[] = [];
  for (const issue of issues) {
    if (!issue.span) continue;
    const idx = transcript.toLowerCase().indexOf(issue.span.toLowerCase());
    if (idx === -1) continue;
    matches.push({ start: idx, end: idx + issue.span.length, issue });
  }
  matches.sort((a, b) => a.start - b.start);

  const nonOverlapping: Match[] = [];
  let lastEnd = -1;
  for (const m of matches) {
    if (m.start >= lastEnd) {
      nonOverlapping.push(m);
      lastEnd = m.end;
    }
  }

  const segments: Segment[] = [];
  let cursor = 0;
  for (const m of nonOverlapping) {
    if (m.start > cursor) segments.push({ text: transcript.slice(cursor, m.start) });
    segments.push({ text: transcript.slice(m.start, m.end), issue: m.issue });
    cursor = m.end;
  }
  if (cursor < transcript.length) segments.push({ text: transcript.slice(cursor) });
  return segments;
}

export function TranscriptViewer({ transcript, issues }: { transcript: string; issues: SentenceIssueLike[] }) {
  const segments = buildSegments(transcript, issues);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Your Answer</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-[15px] leading-7">
          {segments.map((seg, i) =>
            seg.issue ? (
              <ErrorHighlight
                key={i}
                text={seg.text}
                category={seg.issue.category}
                problem={seg.issue.problem}
                suggestion={seg.issue.suggestion}
              />
            ) : (
              <span key={i}>{seg.text}</span>
            )
          )}
        </p>
        <IssueLegend />
      </CardContent>
    </Card>
  );
}
