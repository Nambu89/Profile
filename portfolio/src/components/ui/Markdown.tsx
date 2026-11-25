/**
 * Markdown - Minimal, dependency-free renderer for FerBot chat replies.
 * Renders a safe subset (no raw HTML): **bold**, *italic*, `code`,
 * [label](url) links, unordered/ordered lists, and paragraphs.
 * Tolerant of slightly malformed markdown (e.g. an odd stray asterisk).
 */

import type { ReactNode } from 'react';

interface MarkdownProps {
    text: string;
}

// Only http(s) and mailto links are rendered as <a>: the model's output is
// untrusted, so any other scheme is shown as plain text.
const SAFE_URL = /^(https?:\/\/|mailto:)/i;

// Order matters: bold before italic so ** wins over *.
const INLINE = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`)/g;

function renderInline(text: string, keyPrefix: string): ReactNode[] {
    const nodes: ReactNode[] = [];
    let last = 0;
    let i = 0;
    let match: RegExpExecArray | null;
    INLINE.lastIndex = 0;
    while ((match = INLINE.exec(text)) !== null) {
        if (match.index > last) {
            nodes.push(text.slice(last, match.index));
        }
        if (match[2] !== undefined) {
            nodes.push(<strong key={`${keyPrefix}-b${i}`}>{match[2]}</strong>);
        } else if (match[3] !== undefined) {
            nodes.push(<em key={`${keyPrefix}-i${i}`}>{match[3]}</em>);
        } else if (match[4] !== undefined && !SAFE_URL.test(match[5] ?? '')) {
            // Link with a scheme we don't allow (javascript:, data:...): keep the label as plain text.
            nodes.push(match[4]);
        } else if (match[4] !== undefined) {
            nodes.push(
                <a
                    key={`${keyPrefix}-a${i}`}
                    href={match[5]}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {match[4]}
                </a>
            );
        } else if (match[6] !== undefined) {
            nodes.push(<code key={`${keyPrefix}-c${i}`}>{match[6]}</code>);
        }
        last = INLINE.lastIndex;
        i += 1;
    }
    if (last < text.length) {
        nodes.push(text.slice(last));
    }
    return nodes;
}

export function Markdown({ text }: MarkdownProps) {
    const lines = text.split('\n');
    const blocks: ReactNode[] = [];
    let listItems: string[] | null = null;
    let listOrdered = false;
    let para: string[] = [];
    let key = 0;

    const flushPara = () => {
        if (para.length > 0) {
            const k = key++;
            blocks.push(<p key={`p${k}`}>{renderInline(para.join(' '), `p${k}`)}</p>);
            para = [];
        }
    };

    const flushList = () => {
        if (listItems && listItems.length > 0) {
            const k = key++;
            const items = listItems.map((item, idx) => (
                <li key={`l${k}-${idx}`}>{renderInline(item, `l${k}-${idx}`)}</li>
            ));
            blocks.push(
                listOrdered ? <ol key={`ol${k}`}>{items}</ol> : <ul key={`ul${k}`}>{items}</ul>
            );
        }
        listItems = null;
    };

    for (const raw of lines) {
        const line = raw.trim();
        const bullet = /^[-*•]\s+(.*)$/.exec(line);
        const ordered = /^\d+[.)]\s+(.*)$/.exec(line);
        if (bullet) {
            flushPara();
            if (!listItems || listOrdered) {
                flushList();
                listItems = [];
                listOrdered = false;
            }
            listItems.push(bullet[1] ?? '');
        } else if (ordered) {
            flushPara();
            if (!listItems || !listOrdered) {
                flushList();
                listItems = [];
                listOrdered = true;
            }
            listItems.push(ordered[1] ?? '');
        } else if (line === '') {
            flushPara();
            flushList();
        } else {
            flushList();
            para.push(line);
        }
    }
    flushPara();
    flushList();

    return <>{blocks}</>;
}
