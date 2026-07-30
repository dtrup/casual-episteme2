import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, Compass, MessageSquare, Bookmark } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { remarkMark } from 'remark-mark-highlight';
import rehypeRaw from 'rehype-raw';
import rehypeKatex from 'rehype-katex';
import { cn } from '../utils/cn';
import { generateStream } from '../services/llm';
import { SYSTEM_PROMPT, ROUTING_PROMPT } from '../prompts';
import 'katex/dist/katex.min.css';

const remarkMathOptions = { singleDollarTextMath: true };

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

type TabType = 'route' | 'chat';

export const ContextPanel = () => {
    const [activeTab, setActiveTab] = useState<TabType>('route');
    const [situation, setSituation] = useState('');
    const [routingResult, setRoutingResult] = useState('');
    const [isRouting, setIsRouting] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const routingResultRef = useRef<HTMLDivElement>(null);
    const isProcessingRef = useRef(false);
    const isRoutingRef = useRef(false);

    const [chatSelection, setChatSelection] = useState<{ text: string; position: { x: number; y: number } } | null>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        if (routingResult && routingResultRef.current) {
            routingResultRef.current.scrollTop = routingResultRef.current.scrollHeight;
        }
    }, [routingResult]);

    // Listen for sendToChat events from microbuttons
    useEffect(() => {
        const handleSendToChat = (e: CustomEvent<{ text: string }>) => {
            const text = e.detail.text;
            if (text) {
                setActiveTab('chat');
                setInput(`Regarding: "${text.substring(0, 100)}${text.length > 100 ? '...' : ''}"\n\n`);
            }
        };
        window.addEventListener('sendToChat', handleSendToChat as EventListener);
        return () => window.removeEventListener('sendToChat', handleSendToChat as EventListener);
    }, []);

    const handleRoute = async () => {
        if (!situation.trim() || isRoutingRef.current) return;
        isRoutingRef.current = true;
        setIsRouting(true);
        setRoutingResult('');

        try {
            const stream = generateStream(SYSTEM_PROMPT, ROUTING_PROMPT(situation));
            for await (const chunk of stream) {
                if (chunk.text) setRoutingResult(prev => prev + chunk.text);
            }
        } catch (error) {
            console.error('Routing error:', error);
            setRoutingResult('Error analyzing situation. Check your API key.');
        } finally {
            setIsRouting(false);
            isRoutingRef.current = false;
        }
    };

    const handleSend = async () => {
        if (!input.trim() || isProcessingRef.current) return;
        isProcessingRef.current = true;

        const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input.trim() };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const assistantMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: '' };
        setMessages(prev => [...prev, assistantMessage]);

        try {
            const contextPrompt = situation ? `Context: ${situation}\n\n` : '';
            for await (const chunk of generateStream(SYSTEM_PROMPT, contextPrompt + userMessage.content)) {
                if (chunk.text) {
                    setMessages(prev => prev.map((msg, i) =>
                        i === prev.length - 1 && msg.role === 'assistant'
                            ? { ...msg, content: msg.content + chunk.text }
                            : msg
                    ));
                }
            }
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last.role === 'assistant') last.content = 'Sorry, there was an error. Please check your API key.';
                return [...updated];
            });
        } finally {
            setIsLoading(false);
            isProcessingRef.current = false;
        }
    };

    const handleChatMouseUp = () => {
        const selection = window.getSelection();
        const text = selection?.toString().trim();
        if (text && text.length > 10) {
            const range = selection!.getRangeAt(0);
            const rect = range.getBoundingClientRect();
            setChatSelection({ text, position: { x: rect.left + rect.width / 2, y: rect.top } });
        } else {
            setChatSelection(null);
        }
    };

    const handleBookmarkFromChat = (text: string) => {
        window.dispatchEvent(new CustomEvent('bookmarkFromChat', { detail: { text } }));
        setChatSelection(null);
    };

    return (
        <div className="h-full flex flex-col">
            {/* Tab Bar */}
            <div className="flex border-b border-border-subtle flex-shrink-0">
                <button
                    onClick={() => setActiveTab('route')}
                    className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors",
                        activeTab === 'route'
                            ? "text-accent-primary border-b-2 border-accent-primary bg-accent-primary/5"
                            : "text-text-muted hover:text-text-primary"
                    )}
                >
                    <Compass size={14} />
                    Route Me
                </button>
                <button
                    onClick={() => setActiveTab('chat')}
                    className={cn(
                        "flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium transition-colors",
                        activeTab === 'chat'
                            ? "text-accent-primary border-b-2 border-accent-primary bg-accent-primary/5"
                            : "text-text-muted hover:text-text-primary"
                    )}
                >
                    <MessageSquare size={14} />
                    Chat
                </button>
            </div>

            {/* Route Me Tab */}
            {activeTab === 'route' && (
                <div className="flex flex-col flex-1 min-h-0">
                    <div className="p-4 flex-shrink-0">
                        <label className="text-xs font-medium text-text-muted mb-2 block">
                            Describe your situation
                        </label>
                        <textarea
                            value={situation}
                            onChange={(e) => setSituation(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && e.ctrlKey && handleRoute()}
                            placeholder="What's on your mind? Describe a challenge, question, or context..."
                            className="w-full px-3 py-2 rounded-lg bg-bg-surface border border-border-subtle text-text-primary text-sm resize-none focus:outline-none focus:border-accent-primary placeholder:text-text-muted"
                            rows={4}
                        />
                        <button
                            onClick={handleRoute}
                            disabled={isRouting || !situation.trim()}
                            className="mt-2 w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-accent-primary text-bg-primary text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                            {isRouting ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                            {isRouting ? 'Routing...' : 'Route Me'}
                        </button>
                    </div>

                    {routingResult && (
                        <div
                            ref={routingResultRef}
                            className="flex-1 min-h-0 overflow-y-auto p-4 pt-0"
                        >
                            <div className="p-3 rounded-lg bg-bg-surface border border-border-subtle text-sm">
                                <div className="prose-content text-text-secondary">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm, [remarkMath, remarkMathOptions], remarkMark]}
                                        rehypePlugins={[rehypeRaw, rehypeKatex]}
                                    >
                                        {routingResult}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Chat Tab */}
            {activeTab === 'chat' && (
                <div className="flex-1 flex flex-col min-h-0">
                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4" onMouseUp={handleChatMouseUp}>
                        {messages.length === 0 && (
                            <p className="text-text-muted text-sm text-center py-4">
                                Ask questions about the content, or select text and use "Chat" to discuss it.
                            </p>
                        )}

                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={cn("text-sm", msg.role === 'user' ? "text-text-primary" : "text-text-secondary")}
                            >
                                <span className="font-medium text-xs text-text-muted block mb-1">
                                    {msg.role === 'user' ? 'You' : 'Assistant'}
                                </span>
                                <div className="prose-content">
                                    <ReactMarkdown
                                        remarkPlugins={[remarkGfm, [remarkMath, remarkMathOptions], remarkMark]}
                                        rehypePlugins={[rehypeRaw, rehypeKatex]}
                                    >
                                        {msg.content || '...'}
                                    </ReactMarkdown>
                                </div>
                            </div>
                        ))}

                        <div ref={messagesEndRef} />
                    </div>

                    {/* Chat selection bookmark */}
                    {chatSelection && (
                        <div
                            className="fixed z-50 flex items-center gap-1 p-1 bg-bg-elevated/95 backdrop-blur-xl border border-border-medium rounded-lg shadow-2xl"
                            style={{ left: chatSelection.position.x, top: chatSelection.position.y, transform: 'translate(-50%, -120%)' }}
                        >
                            <button
                                onClick={() => handleBookmarkFromChat(chatSelection.text)}
                                className="flex items-center gap-1.5 px-2 py-1 rounded-md text-amber-400 hover:text-amber-300 hover:bg-amber-400/10 text-xs transition-colors"
                                title="Save to bookmarks"
                            >
                                <Bookmark size={14} />
                                Keep
                            </button>
                        </div>
                    )}

                    {/* Input */}
                    <div className="p-4 border-t border-border-subtle">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                                placeholder="Ask anything..."
                                className="flex-1 px-3 py-2 rounded-lg bg-bg-surface border border-border-subtle text-text-primary text-sm focus:outline-none focus:border-accent-primary placeholder:text-text-muted"
                                disabled={isLoading}
                            />
                            <button
                                onClick={handleSend}
                                disabled={isLoading || !input.trim()}
                                className="px-3 py-2 rounded-lg bg-accent-primary text-bg-primary hover:opacity-90 transition-opacity disabled:opacity-50"
                            >
                                {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
