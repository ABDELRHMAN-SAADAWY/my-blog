'use client';

import React, { useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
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

export default function MarkdownEditor({ value, onChange }: { value: string, onChange: (v: string) => void }) {
    const supabase = createClient();
    const timeoutRef = useRef<NodeJS.Timeout>(null);

    const handleChange = (val: string) => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        timeoutRef.current = setTimeout(() => {
            onChange(val);
        }, 50); // slight debounce
    };

    const handlePaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
        const items = e.clipboardData?.items;
        if (!items) return;

        const imageItem = Array.from(items).find(item => item.type.startsWith('image/'));
        if (!imageItem) return;

        const file = imageItem.getAsFile();
        if (!file) return;

        // Prevent default paste
        e.preventDefault();

        const target = e.target as HTMLTextAreaElement;
        if (target.tagName !== 'TEXTAREA') return;

        const start = target.selectionStart;
        const end = target.selectionEnd;
        const currentValue = target.value;

        // Unique placeholder in case of multiple fast pastes
        const placeholderId = `uploading_${Date.now()}`;
        const placeholder = `\n![جاري الرفع...](${placeholderId})\n`;

        const before = currentValue.substring(0, start);
        const after = currentValue.substring(end);

        handleChange(before + placeholder + after);

        try {
            const fileExt = file.name.split('.').pop() || 'png';
            const fileName = `pasted_${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from('blog-images')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage
                .from('blog-images')
                .getPublicUrl(fileName);

            const finalizedImage = `\n![صورة مرفقة](${publicUrl})\n`;

            // Fetch the LATEST value from the DOM to avoid stale state overwriting
            const latestValue = target.value;
            handleChange(latestValue.replace(placeholder, finalizedImage));

        } catch (error) {
            console.error('Error uploading image:', error);
            const latestValue = target.value;
            handleChange(latestValue.replace(placeholder, '\n*[فشل رفع الصورة]*\n'));
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[800px] w-full">
            {/* WRITING PANE (Raw Textarea) */}
            <div className="flex-1 h-full relative border border-slate-700/50 rounded-2xl overflow-hidden bg-slate-950 shadow-inner group focus-within:border-amber-500/50 transition-colors">
                <div className="absolute top-0 right-0 left-0 bg-slate-900 border-b border-slate-800 px-4 py-2 flex justify-between items-center z-10">
                    <span className="text-xs font-bold text-amber-500 tracking-wider">الـمُـحـرر</span>
                    <span className="text-xs text-slate-500 font-mono text-left">Markdown</span>
                </div>
                <textarea
                    className="w-full h-full p-6 pt-14 bg-transparent text-slate-300 outline-none resize-none"
                    style={{
                        fontFamily: 'ui-monospace, Consolas, "Courier New", monospace',
                        fontSize: '15px',
                        lineHeight: '1.8',
                    }}
                    dir="auto"
                    spellCheck={false}
                    autoFocus={false}
                    value={value}
                    onChange={(e) => handleChange(e.target.value)}
                    onPaste={handlePaste as any}
                    placeholder="اكتب خواطرك هنا..."
                />
            </div>

            {/* LIVE PREVIEW PANE */}
            <div className="flex-1 h-full border border-slate-700/50 rounded-2xl bg-slate-900/40 backdrop-blur-md overflow-hidden flex flex-col shadow-2xl relative">
                <div className="absolute top-0 right-0 left-0 bg-slate-800/80 backdrop-blur-sm border-b border-slate-700/50 px-4 py-2 flex justify-between items-center z-10">
                    <span className="text-xs font-bold text-emerald-400 tracking-wider">الـعـرض نـهـائـي</span>
                    <span className="text-xs text-slate-400 font-sans">Live Preview</span>
                </div>

                <div className="p-6 pt-16 overflow-y-auto w-full h-full elegant-scrollbar">
                    <div dir="auto" className="prose prose-invert prose-emerald prose-lg max-w-none text-slate-200 leading-relaxed whitespace-pre-wrap font-medium tracking-wide text-start prose-p:text-start prose-headings:text-start prose-li:text-start prose-p:my-3 prose-headings:mt-8 prose-headings:mb-4 prose-ul:my-2 prose-ol:my-2 prose-li:my-1 prose-hr:my-6 prose-img:rounded-3xl prose-img:shadow-2xl prose-img:my-6 prose-a:text-amber-400 hover:prose-a:text-amber-300">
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
                                                        <span className="flex-1 font-sans">{title}</span>
                                                        <ChevronDown className="w-5 h-5 opacity-50 group-open:rotate-180 transition-transform" />
                                                    </summary>
                                                    <div className="px-5 pb-4 pt-1 text-slate-300 font-sans leading-relaxed text-base md:text-lg">
                                                        {parsedChildren}
                                                    </div>
                                                </details>
                                            );
                                        }
                                        return (
                                            <div className={`my-4 rounded-2xl overflow-hidden border ${style.border} ${style.bg} ${style.borderLeft} shadow-lg backdrop-blur-sm not-prose`}>
                                                <div className={`flex items-center gap-3 px-5 pt-4 pb-1 font-bold text-[1.1rem] md:text-xl ${style.text}`}>
                                                    {style.icon}
                                                    <span className="font-sans">{title}</span>
                                                </div>
                                                <div className="px-5 pb-4 pt-1 text-slate-300 font-sans leading-relaxed text-base md:text-lg">
                                                    {parsedChildren}
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <blockquote className="border-s-4 border-s-amber-500/50 bg-slate-900/30 rounded-e-2xl py-2 px-5 italic text-slate-300 my-4 shadow-inner" {...props}>
                                            {children}
                                        </blockquote>
                                    );
                                }
                            }}
                        >
                            {value}
                        </ReactMarkdown>
                    </div>
                </div>
            </div>
        </div>
    );
}
