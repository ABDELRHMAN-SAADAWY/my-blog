'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Info, AlertTriangle, CheckCircle, Flame, Lightbulb, BookOpen, ChevronDown } from 'lucide-react';

const getCalloutStyles = (type: string) => {
    switch (type.toLowerCase()) {
        case 'info':
        case 'todo': return { bg: 'bg-blue-950/30', border: 'border-blue-500/20', borderLeft: 'border-s-4 border-s-blue-500', text: 'text-blue-400', icon: <Info className="w-5 h-5 flex-shrink-0" /> };
        case 'warning':
        case 'caution': return { bg: 'bg-amber-950/30', border: 'border-amber-500/20', borderLeft: 'border-s-4 border-s-amber-500', text: 'text-amber-400', icon: <AlertTriangle className="w-5 h-5 flex-shrink-0" /> };
        case 'danger':
        case 'error':
        case 'bug': return { bg: 'bg-rose-950/30', border: 'border-rose-500/20', borderLeft: 'border-s-4 border-s-rose-500', text: 'text-rose-400', icon: <Flame className="w-5 h-5 flex-shrink-0" /> };
        case 'success':
        case 'check':
        case 'done': return { bg: 'bg-emerald-950/30', border: 'border-emerald-500/20', borderLeft: 'border-s-4 border-s-emerald-500', text: 'text-emerald-400', icon: <CheckCircle className="w-5 h-5 flex-shrink-0" /> };
        case 'tip':
        case 'hint': return { bg: 'bg-purple-950/30', border: 'border-purple-500/20', borderLeft: 'border-s-4 border-s-purple-500', text: 'text-purple-400', icon: <Lightbulb className="w-5 h-5 flex-shrink-0" /> };
        case 'abstract':
        case 'summary':
        case 'note':
        case 'example':
        case 'quote': return { bg: 'bg-slate-800/40', border: 'border-slate-500/30', borderLeft: 'border-s-4 border-s-slate-400', text: 'text-slate-300', icon: <BookOpen className="w-5 h-5 flex-shrink-0" /> };
        default: return { bg: 'bg-slate-800/40', border: 'border-white/10', borderLeft: 'border-s-4 border-s-slate-500', text: 'text-slate-300', icon: <Info className="w-5 h-5 flex-shrink-0" /> };
    }
};

export default function PostMarkdown({ content }: { content: string }) {
    if (!content) {
        return <p className="text-slate-500 italic text-center mt-20">ستظهر المعاينة هنا...</p>;
    }

    return (
        <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
                blockquote({ node, children, className, ...props }) {
                    let isCallout = false;
                    let type = '';
                    let isCollapsible = false;
                    let defaultOpen = false;
                    let title = '';
                    let foundMetadata = false;

                    const processChildren = (nodes: React.ReactNode): React.ReactNode => {
                        return React.Children.map(nodes, (child) => {
                            if (foundMetadata) return child;

                            if (typeof child === 'string') {
                                const lines = child.split('\n');
                                const firstLine = lines[0];
                                const match = firstLine.match(/^\s*\[!([a-zA-Z0-9_-]+)\]([+-]?)(.*)/);

                                if (match) {
                                    isCallout = true;
                                    type = match[1];
                                    if (match[2] === '-') { isCollapsible = true; defaultOpen = false; }
                                    else if (match[2] === '+') { isCollapsible = true; defaultOpen = true; }

                                    title = match[3].trim() || type.charAt(0).toUpperCase() + type.slice(1);
                                    foundMetadata = true;

                                    lines.shift();
                                    return lines.join('\n');
                                }
                                // If first text node inside blockquote isn't a callout, stop searching
                                foundMetadata = true;
                                return child;
                            }

                            if (React.isValidElement<{ children: React.ReactNode }>(child)) {
                                const updatedProps = { ...child.props, children: processChildren(child.props.children) };
                                return React.cloneElement(child, updatedProps);
                            }
                            return child;
                        });
                    };

                    const parsedChildren = processChildren(children);

                    if (isCallout) {
                        const style = getCalloutStyles(type);

                        if (isCollapsible) {
                            return (
                                <details className={`my-4 rounded-2xl overflow-hidden border ${style.border} ${style.bg} ${style.borderLeft} shadow-lg backdrop-blur-sm group not-prose`} open={defaultOpen}>
                                    <summary className={`flex items-center gap-3 px-5 py-3 cursor-pointer select-none font-bold text-[1.1rem] md:text-xl ${style.text} hover:bg-white/5 transition-colors`}>
                                        {style.icon}
                                        <span dir="auto" className="flex-1 font-sans">{title}</span>
                                        <ChevronDown className="w-5 h-5 opacity-50 group-open:rotate-180 transition-transform" />
                                    </summary>
                                    <div dir="auto" className="px-5 pb-4 pt-1 text-slate-300 font-sans leading-relaxed text-base md:text-lg">
                                        {parsedChildren}
                                    </div>
                                </details>
                            );
                        }

                        return (
                            <div className={`my-4 rounded-2xl overflow-hidden border ${style.border} ${style.bg} ${style.borderLeft} shadow-lg backdrop-blur-sm not-prose`}>
                                <div className={`flex items-center gap-3 px-5 pt-4 pb-1 font-bold text-[1.1rem] md:text-xl ${style.text}`}>
                                    {style.icon}
                                    <span dir="auto" className="font-sans">{title}</span>
                                </div>
                                <div dir="auto" className="px-5 pb-4 pt-1 text-slate-300 font-sans leading-relaxed text-base md:text-lg">
                                    {parsedChildren}
                                </div>
                            </div>
                        );
                    }

                    // Normal blockquote without callout formatting
                    return (
                        <blockquote className="border-s-4 border-s-amber-500/50 bg-slate-900/30 rounded-e-2xl py-2 px-5 italic text-slate-300 my-4 shadow-inner" {...props}>
                            {children}
                        </blockquote>
                    );
                }
            }}
        >
            {content}
        </ReactMarkdown>
    );
}
