import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useNavigationStore } from '../stores/navigationStore';
import { categories, getItemById } from '../data';
import {
    buildGraphData,
    getRelationshipLabel,
    RELATIONSHIP_COLORS,
    type GraphNode,
    type GraphLink,
    type RelationshipType,
} from '../data/relationships';
import { Search, Maximize, X, ChevronRight, Eye, EyeOff } from 'lucide-react';

const nodeId = (endpoint: number | GraphNode): number =>
    typeof endpoint === 'object' ? endpoint.id : endpoint;

export const ItemGraph = () => {
    const { setItem, setCategory } = useNavigationStore();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const graphRef = useRef<any>(undefined);
    const containerRef = useRef<HTMLDivElement>(null);

    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
    const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchOpen, setSearchOpen] = useState(false);
    const [hiddenCategories, setHiddenCategories] = useState<Set<string>>(new Set());
    const [focusedCategory, setFocusedCategory] = useState<string | null>(null);
    const [focusedEdgeType, setFocusedEdgeType] = useState<RelationshipType | null>(null);
    const [legendCollapsed, setLegendCollapsed] = useState(false);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const observer = new ResizeObserver(entries => {
            for (const entry of entries) {
                setDimensions({ width: entry.contentRect.width, height: entry.contentRect.height });
            }
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            graphRef.current?.zoomToFit(600, 80);
        }, 1500);
        return () => clearTimeout(timer);
    }, []);

    const graphData = useMemo(() => {
        const filterCats = hiddenCategories.size > 0
            ? new Set(categories.filter(c => !hiddenCategories.has(c.id)).map(c => c.id))
            : undefined;
        return buildGraphData(filterCats);
    }, [hiddenCategories]);

    const searchResults = useMemo(() => {
        if (!searchTerm.trim()) return [];
        const term = searchTerm.toLowerCase();
        return graphData.nodes
            .filter(n => n.name.toLowerCase().includes(term) || n.description.toLowerCase().includes(term))
            .slice(0, 20);
    }, [searchTerm, graphData.nodes]);

    const searchMatchIds = useMemo(() => new Set(searchResults.map(n => n.id)), [searchResults]);

    const focusNode = selectedNode || hoveredNode;

    const connectedIds = useMemo(() => {
        if (!focusNode) return new Set<number>();
        const ids = new Set<number>();
        graphData.links.forEach(l => {
            const src = nodeId(l.source);
            const tgt = nodeId(l.target);
            if (src === focusNode.id) ids.add(tgt);
            if (tgt === focusNode.id) ids.add(src);
        });
        return ids;
    }, [focusNode, graphData.links]);

    const connections = useMemo(() => {
        if (!focusNode) return [];
        return graphData.links
            .filter(l => nodeId(l.source) === focusNode.id || nodeId(l.target) === focusNode.id)
            .map(l => {
                const otherId = nodeId(l.source) === focusNode.id ? nodeId(l.target) : nodeId(l.source);
                const other = getItemById(otherId);
                return { name: other?.name || `#${otherId}`, type: l.type as RelationshipType, id: otherId };
            });
    }, [focusNode, graphData.links]);

    const handleNodeClick = useCallback((node: GraphNode) => {
        setSelectedNode(prev => prev?.id === node.id ? null : node);
    }, []);

    const navigateToItem = useCallback((id: number) => {
        const item = getItemById(id);
        if (item) {
            setCategory(item.categoryId);
            setItem(item.id);
        }
    }, [setCategory, setItem]);

    const handleBackgroundClick = useCallback(() => {
        setSelectedNode(null);
        setFocusedCategory(null);
        setFocusedEdgeType(null);
    }, []);

    const handleZoomToFit = useCallback(() => {
        graphRef.current?.zoomToFit(400, 60);
    }, []);

    const zoomToNode = useCallback((node: GraphNode) => {
        setSelectedNode(node);
        setSearchOpen(false);
        graphRef.current?.centerAt(node.x, node.y, 600);
        graphRef.current?.zoom(5, 600);
    }, []);

    const focusedCategoryNodeIds = useMemo(() => {
        if (!focusedCategory) return new Set<number>();
        return new Set(graphData.nodes.filter(n => n.categoryId === focusedCategory).map(n => n.id));
    }, [focusedCategory, graphData.nodes]);

    const focusedCategoryConnectedIds = useMemo(() => {
        if (!focusedCategory) return new Set<number>();
        const ids = new Set<number>();
        graphData.links.forEach(l => {
            const src = nodeId(l.source);
            const tgt = nodeId(l.target);
            if (focusedCategoryNodeIds.has(src)) ids.add(tgt);
            if (focusedCategoryNodeIds.has(tgt)) ids.add(src);
        });
        return ids;
    }, [focusedCategory, graphData.links, focusedCategoryNodeIds]);

    const edgeCounts = useMemo(() => {
        const counts: Record<string, number> = {};
        graphData.links.forEach(l => {
            counts[l.type as string] = (counts[l.type as string] || 0) + 1;
        });
        return counts;
    }, [graphData.links]);

    const focusedEdgeNodeIds = useMemo(() => {
        if (!focusedEdgeType) return new Set<number>();
        const ids = new Set<number>();
        graphData.links.forEach(l => {
            if ((l.type as RelationshipType) === focusedEdgeType) {
                ids.add(nodeId(l.source));
                ids.add(nodeId(l.target));
            }
        });
        return ids;
    }, [focusedEdgeType, graphData.links]);

    const paintNode = useCallback((node: GraphNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const isSearching = searchTerm.trim().length > 0 && searchOpen;
        const isMatch = searchMatchIds.has(node.id);
        const isFocus = focusNode?.id === node.id;
        const isConnected = focusNode && connectedIds.has(node.id);
        const hasFocus = !!focusNode;
        const hasCatFocus = !!focusedCategory;
        const isInFocusedCat = focusedCategoryNodeIds.has(node.id);
        const isConnectedToFocusedCat = focusedCategoryConnectedIds.has(node.id);
        const hasEdgeFocus = !!focusedEdgeType;
        const isEdgeMember = focusedEdgeNodeIds.has(node.id);

        let alpha = 1;
        if (isSearching && !isMatch && !isFocus) alpha = 0.08;
        else if (hasFocus && !isFocus && !isConnected) alpha = 0.1;
        else if (hasEdgeFocus && !isEdgeMember && !isFocus) alpha = 0.06;
        else if (hasCatFocus && !isInFocusedCat && !isConnectedToFocusedCat && !isFocus) alpha = 0.06;
        else if (hasCatFocus && !isInFocusedCat && isConnectedToFocusedCat) alpha = 0.35;

        const size = node.val;
        ctx.globalAlpha = alpha;

        if (isSearching && isMatch) {
            ctx.beginPath();
            ctx.arc(node.x!, node.y!, size + 3, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(255,255,255,0.15)';
            ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(node.x!, node.y!, size, 0, 2 * Math.PI);
        ctx.fillStyle = node.color;
        ctx.fill();

        if (isFocus) {
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2 / globalScale;
            ctx.stroke();
        } else if (isConnected) {
            ctx.strokeStyle = 'rgba(255,255,255,0.5)';
            ctx.lineWidth = 1 / globalScale;
            ctx.stroke();
        }

        const showLabel = globalScale > 1.2 || isFocus || isConnected
            || (isSearching && isMatch)
            || (hasCatFocus && isInFocusedCat)
            || (hasEdgeFocus && isEdgeMember);

        if (showLabel) {
            const fontSize = Math.min((isFocus ? 12 : 9) / globalScale, isFocus ? 6 : 4);
            if (fontSize > 0.8) {
                ctx.font = `${isFocus ? 'bold ' : ''}${fontSize}px Inter, system-ui, sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'top';
                const text = node.name;
                const textWidth = ctx.measureText(text).width;
                const padding = 1 / globalScale;
                const textY = node.y! + size + 1.5 / globalScale;
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.fillRect(node.x! - textWidth / 2 - padding, textY - padding, textWidth + padding * 2, fontSize + padding * 2);
                ctx.fillStyle = alpha < 0.5 ? `rgba(200,200,200,${alpha})` : 'rgba(255,255,255,0.95)';
                ctx.fillText(text, node.x!, textY);
            }
        }

        ctx.globalAlpha = 1;
    }, [searchTerm, searchOpen, searchMatchIds, focusNode, connectedIds, focusedCategory, focusedCategoryNodeIds, focusedCategoryConnectedIds, focusedEdgeType, focusedEdgeNodeIds]);

    const paintLink = useCallback((link: GraphLink, ctx: CanvasRenderingContext2D, globalScale: number) => {
        const src = link.source as unknown as GraphNode;
        const tgt = link.target as unknown as GraphNode;
        if (!src.x || !tgt.x) return;

        const srcId = nodeId(link.source);
        const tgtId = nodeId(link.target);
        const isActive = focusNode && (srcId === focusNode.id || tgtId === focusNode.id);
        const hasEdgeFocus = !!focusedEdgeType;
        const matchesEdgeType = hasEdgeFocus && (link.type as RelationshipType) === focusedEdgeType;
        const anyFocus = !!focusNode || !!focusedCategory || hasEdgeFocus;

        ctx.beginPath();
        ctx.moveTo(src.x, src.y!);
        ctx.lineTo(tgt.x, tgt.y!);

        if (isActive) {
            ctx.strokeStyle = link.color;
            ctx.lineWidth = 2 / globalScale;
            ctx.globalAlpha = 0.8;
        } else if (hasEdgeFocus && matchesEdgeType) {
            ctx.strokeStyle = link.color;
            ctx.lineWidth = 2 / globalScale;
            ctx.globalAlpha = 0.7;
        } else {
            ctx.strokeStyle = 'rgba(120,120,120,0.12)';
            ctx.lineWidth = 0.5 / globalScale;
            ctx.globalAlpha = anyFocus ? 0.02 : 0.12;
        }

        if ((link.type as RelationshipType) === 'oppositional') {
            ctx.setLineDash([3 / globalScale, 3 / globalScale]);
        }
        ctx.stroke();
        ctx.setLineDash([]);

        const linkType = link.type as RelationshipType;
        if (['compositional', 'sequential', 'hierarchical'].includes(linkType)) {
            const dx = tgt.x - src.x;
            const dy = tgt.y! - src.y!;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len > 0) {
                const stopDist = (tgt as GraphNode).val + 1 / globalScale;
                const tipX = tgt.x - (dx / len) * stopDist;
                const tipY = tgt.y! - (dy / len) * stopDist;
                const arrowLen = Math.min(6 / globalScale, len * 0.3);
                const arrowWidth = arrowLen * 0.5;
                const angle = Math.atan2(dy, dx);
                const baseX = tipX - arrowLen * Math.cos(angle);
                const baseY = tipY - arrowLen * Math.sin(angle);
                ctx.beginPath();
                ctx.moveTo(tipX, tipY);
                ctx.lineTo(baseX - arrowWidth * Math.sin(angle), baseY + arrowWidth * Math.cos(angle));
                ctx.lineTo(baseX + arrowWidth * Math.sin(angle), baseY - arrowWidth * Math.cos(angle));
                ctx.closePath();
                ctx.fillStyle = ctx.strokeStyle;
                ctx.fill();
            }
        }

        ctx.globalAlpha = 1;
    }, [focusNode, focusedCategory, focusedEdgeType]);

    const toggleCategory = (catId: string) => {
        setHiddenCategories(prev => {
            const next = new Set(prev);
            if (next.has(catId)) next.delete(catId); else next.add(catId);
            return next;
        });
    };

    return (
        <div className="h-full flex flex-col">
            {/* Controls */}
            <div className="flex-shrink-0 p-2.5 border-b border-border-subtle bg-bg-secondary">
                <div className="flex items-center gap-3 flex-wrap">
                    <div className="relative">
                        <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchTerm}
                            onFocus={() => setSearchOpen(true)}
                            onChange={e => { setSearchTerm(e.target.value); setSearchOpen(true); }}
                            className="pl-8 pr-8 py-1.5 rounded-lg border border-border-subtle bg-bg-surface text-sm text-text-primary placeholder:text-text-muted w-56 focus:outline-none focus:border-accent-primary"
                        />
                        {searchTerm && (
                            <button
                                onClick={() => { setSearchTerm(''); setSearchOpen(false); }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary"
                            >
                                <X size={12} />
                            </button>
                        )}
                        {searchOpen && searchResults.length > 0 && (
                            <div className="absolute top-full left-0 mt-1 w-80 max-h-64 overflow-y-auto rounded-lg bg-bg-elevated border border-border-medium shadow-xl z-50">
                                {searchResults.map(node => (
                                    <button
                                        key={node.id}
                                        onClick={() => zoomToNode(node)}
                                        className="w-full text-left px-3 py-2 hover:bg-bg-surface border-b border-border-subtle/50 last:border-0"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: node.color }} />
                                            <span className="text-xs font-medium text-text-primary truncate">{node.name}</span>
                                        </div>
                                        <div className="text-[10px] text-text-muted mt-0.5 truncate pl-5">{node.description}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        onClick={handleZoomToFit}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-subtle hover:bg-bg-surface text-xs text-text-secondary hover:text-text-primary transition-colors"
                    >
                        <Maximize size={13} />
                        Fit
                    </button>

                    <span className="text-[10px] text-text-muted ml-auto">
                        {graphData.nodes.length} items &middot; {graphData.links.length} edges
                    </span>
                </div>
            </div>

            {/* Graph */}
            <div className="flex-1 flex relative overflow-hidden">
                <div ref={containerRef} className="flex-1 bg-bg-primary">
                    <ForceGraph2D
                        ref={graphRef}
                        graphData={graphData}
                        width={dimensions.width}
                        height={dimensions.height}
                        nodeId="id"
                        nodeCanvasObject={paintNode}
                        nodePointerAreaPaint={(node: GraphNode, color, ctx) => {
                            ctx.beginPath();
                            ctx.arc(node.x!, node.y!, node.val + 3, 0, 2 * Math.PI);
                            ctx.fillStyle = color;
                            ctx.fill();
                        }}
                        linkCanvasObject={paintLink}
                        onNodeHover={(node: GraphNode | null) => setHoveredNode(node)}
                        onNodeClick={handleNodeClick}
                        onBackgroundClick={handleBackgroundClick}
                        d3AlphaDecay={0.015}
                        d3VelocityDecay={0.25}
                        cooldownTicks={300}
                        warmupTicks={100}
                        enableNodeDrag={true}
                        minZoom={0.3}
                        maxZoom={12}
                        backgroundColor="transparent"
                    />
                </div>

                {/* Detail panel */}
                {focusNode && (
                    <div className="absolute top-3 right-3 w-72 max-h-[85%] overflow-y-auto rounded-lg bg-bg-elevated border border-border-medium shadow-xl z-10">
                        <div className="p-3 pb-2 border-b border-border-subtle">
                            <div className="flex items-start justify-between gap-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: focusNode.color }} />
                                        <span className="text-[10px] text-text-muted truncate">{focusNode.categoryName}</span>
                                    </div>
                                    <h3 className="text-sm font-semibold text-text-primary leading-tight">{focusNode.name}</h3>
                                </div>
                                {selectedNode && (
                                    <button onClick={() => setSelectedNode(null)} className="text-text-muted hover:text-text-primary mt-0.5">
                                        <X size={14} />
                                    </button>
                                )}
                            </div>
                            <p className="text-[11px] text-text-secondary mt-1.5 leading-relaxed">{focusNode.description}</p>
                            <button
                                onClick={() => navigateToItem(focusNode.id)}
                                className="mt-2 flex items-center gap-1 text-[11px] text-accent-primary hover:underline"
                            >
                                Open content <ChevronRight size={12} />
                            </button>
                        </div>

                        {connections.length > 0 && (
                            <div className="p-3 pt-2">
                                <div className="text-[9px] text-text-muted uppercase tracking-wider mb-1.5 font-semibold">
                                    {connections.length} Connection{connections.length !== 1 && 's'}
                                </div>
                                <div className="space-y-0.5">
                                    {connections.map((cp, i) => (
                                        <button
                                            key={i}
                                            onClick={() => {
                                                const n = graphData.nodes.find(n => n.id === cp.id);
                                                if (n) zoomToNode(n);
                                            }}
                                            className="flex items-center gap-1.5 text-[11px] w-full text-left py-0.5 px-1 rounded hover:bg-bg-surface"
                                        >
                                            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: RELATIONSHIP_COLORS[cp.type] }} />
                                            <span className="text-text-muted flex-shrink-0">{getRelationshipLabel(cp.type)}</span>
                                            <span className="text-text-primary font-medium truncate">{cp.name}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Category legend */}
                <div className={`absolute bottom-3 left-3 rounded-lg bg-bg-elevated/90 backdrop-blur border border-border-subtle shadow-lg z-10 transition-all ${legendCollapsed ? 'p-2' : 'p-3'}`}>
                    <button
                        onClick={() => setLegendCollapsed(!legendCollapsed)}
                        className="text-[10px] text-text-muted uppercase tracking-wider font-semibold flex items-center gap-1 hover:text-text-primary"
                    >
                        <ChevronRight size={10} className={`transition-transform ${legendCollapsed ? '' : 'rotate-90'}`} />
                        {legendCollapsed ? 'Legend' : 'Categories'}
                    </button>
                    {!legendCollapsed && (
                        <div className="space-y-0.5 mt-1.5">
                            {categories.map(cat => {
                                const isHidden = hiddenCategories.has(cat.id);
                                const isFocused = focusedCategory === cat.id;
                                return (
                                    <div key={cat.id} className={`flex items-center gap-1 group ${isHidden ? 'opacity-25' : 'opacity-100'}`}>
                                        <button
                                            onClick={() => {
                                                if (!isHidden) setFocusedCategory(prev => prev === cat.id ? null : cat.id);
                                            }}
                                            className={`flex items-center gap-1.5 flex-1 min-w-0 text-left px-1 py-0.5 rounded transition-colors ${isFocused ? 'bg-bg-surface ring-1 ring-border-medium' : 'hover:bg-bg-surface'}`}
                                        >
                                            <span className="w-2 h-2 rounded-sm flex-shrink-0" style={{ backgroundColor: cat.color }} />
                                            <span className={`text-[10px] truncate ${isFocused ? 'text-text-primary font-semibold' : 'text-text-secondary'}`}>{cat.name}</span>
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); if (focusedCategory === cat.id) setFocusedCategory(null); toggleCategory(cat.id); }}
                                            className="flex-shrink-0 p-0.5 rounded opacity-0 group-hover:opacity-100 hover:bg-bg-surface text-text-muted hover:text-text-primary transition-opacity"
                                            title={isHidden ? 'Show' : 'Hide'}
                                        >
                                            {isHidden ? <Eye size={10} /> : <EyeOff size={10} />}
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Edge type legend */}
                <div className="absolute bottom-3 right-3 rounded-lg bg-bg-elevated/90 backdrop-blur border border-border-subtle shadow-lg z-10 p-2.5 max-w-[200px]">
                    <div className="text-[10px] text-text-muted uppercase tracking-wider font-semibold mb-1.5">Edges</div>
                    <div className="space-y-0.5">
                        {(Object.entries(RELATIONSHIP_COLORS) as [RelationshipType, string][]).map(([type, color]) => {
                            const isFocused = focusedEdgeType === type;
                            return (
                                <button
                                    key={type}
                                    onClick={() => setFocusedEdgeType(prev => prev === type ? null : type)}
                                    className={`flex items-center gap-1.5 px-1.5 py-1 rounded w-full text-left transition-colors ${isFocused ? 'bg-bg-surface ring-1 ring-border-medium' : 'hover:bg-bg-surface/60'}`}
                                >
                                    <span className="flex-shrink-0 rounded" style={{ backgroundColor: color, width: 14, height: isFocused ? 3 : 2 }} />
                                    <span className={`text-[10px] flex-1 ${isFocused ? 'text-text-primary font-semibold' : 'text-text-muted'}`}>
                                        {getRelationshipLabel(type)}
                                    </span>
                                    <span className="text-[9px] text-text-muted/60">{edgeCounts[type] || 0}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};
