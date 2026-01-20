import React from 'react';
import {
    AbsoluteFill,
    useCurrentFrame,
    useVideoConfig,
} from 'remotion';
import type {
    ProcessVisual1Props,
    Section2Item,
    Section3Item,
} from './props';
import { EditText } from '../../../lib/text/EditText';
import { EditIcon } from '../../../lib/icon/EditIcon';

type Point = { x: number; y: number };

export const ProcessVisual1: React.FC<ProcessVisual1Props> = (props) => {
    const frame = useCurrentFrame();
    const { width, height, fps, durationInFrames } = useVideoConfig();

    const section2 = clampArray(props.section2, 2, 4);
    const section3 = clampArray(props.section3, 2, 4);

    return (
        <AbsoluteFill
            style={{
                background:
                    'radial-gradient(circle at top left, #f5fbff 0%, #e0f0ff 40%, #eef4ff 100%)',
                fontFamily:
                    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            }}
        >
            <Diagram
                width={width}
                height={height}
                frame={frame}
                fps={fps}
                durationInFrames={durationInFrames}
                section1={props.section1}
                section2={section2}
                section3={section3}
            />
        </AbsoluteFill>
    );
};

// ----------------------------------------------------
// Diagram layout + animation wiring
// ----------------------------------------------------

type DiagramProps = {
    width: number;
    height: number;
    frame: number;
    fps: number;
    durationInFrames: number;
    section1: ProcessVisual1Props['section1'];
    section2: ProcessVisual1Props['section2'];
    section3: ProcessVisual1Props['section3'];
};

const Diagram: React.FC<DiagramProps> = ({
    width,
    height,
    frame,
    fps,
    durationInFrames,
    section1,
    section2,
    section3,
}) => {
    // Layout constants (you can tweak these for spacing)
    const leftPanelW = width * 0.13;
    const leftPanelH = height * 0.30;
    const leftPanelX = width * 0.07;
    const leftPanelY = (height - leftPanelH) / 2;

    const hubR = Math.min(width, height) * 0.11;
    const hubCx = width * 0.52;
    const hubCy = height * 0.5;

    const section2X = width * 0.30;
    const section2TopY = hubCy - hubR * 1.6;
    const section2BottomY = hubCy + hubR * 1.6;

    const section3StartX = width * 0.66;
    const section3EndX = width * 0.90;
    const section3Y = hubCy;

    // Positions for middle column “boxes” (center of icon box)
    const section2Positions: Point[] = distributeVertically(
        section2.length,
        section2X,
        section2TopY,
        section2BottomY
    );

    // Positions for right “boxes” (center of icon box)
    const section3Positions: Point[] = distributeHorizontally(
        section3.length,
        section3StartX,
        section3EndX,
        section3Y
    );

    // Separate exits from the left panel for each middle node
    const leftExitX = leftPanelX + leftPanelW;
    const leftExitTopY = leftPanelY + leftPanelH * 0.25;
    const leftExitBottomY = leftPanelY + leftPanelH * 0.75;
    const leftExits: Point[] = distributeVertically(
        section2.length,
        leftExitX,
        leftExitTopY,
        leftExitBottomY
    );

    // Separate entry points on the left side of the hub (no merging before logo)
    const hubEntryX = hubCx - hubR;
    const hubEntryTopY = hubCy - hubR * 0.6;
    const hubEntryBottomY = hubCy + hubR * 0.6;
    const hubEntries: Point[] = distributeVertically(
        section2.length,
        hubEntryX,
        hubEntryTopY,
        hubEntryBottomY
    );

    const hubRightAnchor: Point = {
        x: hubCx + hubR,
        y: hubCy,
    };

    // Progress 0 → 1 over full clip
    const progress =
        durationInFrames > 1 ? frame / (durationInFrames - 1) : 0;
    const hubRotationDeg = 360 * progress; // one full spin

    return (
        <>
            {/* Pipes + animated dots */}
            <FlowLines
                width={width}
                height={height}
                frame={frame}
                durationInFrames={durationInFrames}
                leftExits={leftExits}
                section2Positions={section2Positions}
                hubEntries={hubEntries}
                hubRightAnchor={hubRightAnchor}
                section3Positions={section3Positions}
            />

            {/* Foreground nodes */}
            <LeftPanel
                x={leftPanelX}
                y={leftPanelY}
                width={leftPanelW}
                height={leftPanelH}
                section1={section1}
            />

            <Section2Column items={section2} positions={section2Positions} />

            <CenterHub
                cx={hubCx}
                cy={hubCy}
                r={hubR}
                rotationDeg={hubRotationDeg}
            />

            <RightSteps items={section3} positions={section3Positions} />
        </>
    );
};

// ----------------------------------------------------
// ----------------------------------------------------
// Left card
// ----------------------------------------------------

type LeftPanelProps = {
    x: number;
    y: number;
    width: number;
    height: number;
    section1: ProcessVisual1Props['section1'];
};

const LeftPanel: React.FC<LeftPanelProps> = ({
    x,
    y,
    width,
    height,
    section1,
}) => {
    return (
        <div
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width,
                height,
                backgroundColor: '#f8fafc',
                borderRadius: 18,
                boxShadow: '0 20px 50px rgba(15, 23, 42, 0.14)',
                padding: 32,
                display: 'flex',
                flexDirection: 'column',
            }}
        >
            {/* Heading */}
            <EditText
                value={section1.heading}
                style={{
                    fontSize: 32,
                    fontWeight: 700,
                    color: '#1f2937',
                    marginBottom: 12,
                }}
            />

            {/* Items with separators like the reference */}
            <div
                style={{
                    marginTop: 4,
                    borderTop: '1px solid #e5e7eb',
                }}
            >
                {section1.items.map((item, index) => (
                    <div
                        key={index}
                        style={{
                            padding: '12px 0',
                            borderBottom:
                                index === section1.items.length - 1
                                    ? 'none'
                                    : '1px solid #e5e7eb',
                        }}
                    >
                        <EditText
                            value={item}
                            style={{
                                fontSize: 24,
                                color: '#4b5563',
                                fontWeight: 600,
                            }}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

// ----------------------------------------------------
// Center hub with rotating border + logo icon
// ----------------------------------------------------

type CenterHubProps = {
    cx: number;
    cy: number;
    r: number;
    rotationDeg: number;
};

const CenterHub: React.FC<CenterHubProps> = ({
    cx,
    cy,
    r,
    rotationDeg,
}) => {
    const size = r * 2;
    const x = cx - r;
    const y = cy - r;
    const iconSize = size * 0.28;

    return (
        <div
            style={{
                position: 'absolute',
                left: x,
                top: y,
                width: size,
                height: size,
                borderRadius: '50%',
                background:
                    'radial-gradient(circle, #ffffff 0%, #f3f4ff 70%, #e0ecff 100%)',
                boxShadow: '0 18px 40px rgba(15,23,42,0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {/* Rotating border ring */}
            <div
                style={{
                    position: 'absolute',
                    inset: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: '50%',
                        borderWidth: 4,
                        borderStyle: 'solid',
                        borderColor: 'transparent',
                        borderTopColor: '#3b82f6',
                        borderRightColor: '#22c55e',
                        borderBottomColor: '#3b82f6',
                        borderLeftColor: '#22c55e',
                        transform: `rotate(${rotationDeg}deg)`,
                        transformOrigin: '50% 50%',
                    }}
                />
            </div>

            {/* Inner circle with logo + text */}
            <div
                style={{
                    position: 'relative',
                    width: size * 0.65,
                    height: size * 0.65,
                    borderRadius: '50%',
                    backgroundColor: '#ffffff',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 4,
                    textAlign: 'center',
                    gap: 4,
                }}
            >
                {/* Logo in the middle (example using EditIcon; you can swap to image) */}
                <EditIcon icon="center-logo" size={iconSize} />

                <EditText
                    value="Test Reporting & Analytics"
                    style={{
                        fontSize: 16,
                        lineHeight: 1.2,
                        color: '#0f172a',
                        fontWeight: 600,
                    }}
                />
            </div>
        </div>
    );
};

// ----------------------------------------------------
// Middle-left column (section2) – icon inside box, text below
// ----------------------------------------------------

type Section2ColumnProps = {
    items: Section2Item[];
    positions: Point[];
};

const Section2Column: React.FC<Section2ColumnProps> = ({
    items,
    positions,
}) => {
    return (
        <>
            {items.map((item, index) => {
                const pos = positions[index];

                const boxSize = 80;        // square box for the icon
                const labelHeight = 30;    // reserved area for the label under the box
                const groupHeight = boxSize + labelHeight;
                const groupTop = pos.y - boxSize / 2; // so pos.y is center of the box

                return (
                    <div
                        key={index}
                        style={{
                            position: 'absolute',
                            left: pos.x - boxSize / 2,
                            top: groupTop,
                            width: boxSize,
                            height: groupHeight,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        {/* Icon box */}
                        <div
                            style={{
                                width: boxSize,
                                height: boxSize,
                                backgroundColor: '#ffffff',
                                borderRadius: 16,
                                boxShadow: '0 12px 24px rgba(15,23,42,0.12)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <EditIcon icon={item.icon} size={38} />
                        </div>

                        {/* Label below box */}
                        <EditText
                            value={item.text}
                            style={{
                                marginTop: 6,
                                fontSize: 18,
                                color: '#4b5563',
                                fontWeight: 600,
                                textAlign: 'center',
                            }}
                        />
                    </div>
                );
            })}
        </>
    );
};

// ----------------------------------------------------
// Right-side steps (section3) – icon inside box, text below
// ----------------------------------------------------

type RightStepsProps = {
    items: Section3Item[];
    positions: Point[];
};

const RightSteps: React.FC<RightStepsProps> = ({ items, positions }) => {
    return (
        <>
            {items.map((item, index) => {
                const pos = positions[index];

                const boxSize = 120;
                const labelHeight = 30;
                const groupHeight = boxSize + labelHeight;
                const groupTop = pos.y - boxSize / 2;

                return (
                    <div
                        key={index}
                        style={{
                            position: 'absolute',
                            left: pos.x - boxSize / 2,
                            top: groupTop,
                            width: boxSize,
                            height: groupHeight,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                        }}
                    >
                        {/* Icon box */}
                        <div
                            style={{
                                width: boxSize,
                                height: boxSize,
                                backgroundColor: '#ffffff',
                                borderRadius: 18,
                                boxShadow: '0 14px 28px rgba(15,23,42,0.14)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            <EditIcon icon={item.icon} size={48} />
                        </div>

                        {/* Label below box */}
                        <EditText
                            value={item.text}
                            style={{
                                marginTop: 8,
                                fontSize: 20,
                                color: '#4b5563',
                                fontWeight: 600,
                                textAlign: 'center',
                            }}
                        />
                    </div>
                );
            })}
        </>
    );
};

// ----------------------------------------------------
// Flow lines + animated dots (curved, separate, with your speed)
// ----------------------------------------------------

type FlowLinesProps = {
    width: number;
    height: number;
    frame: number;
    durationInFrames: number;
    leftExits: Point[];          // right edge of left panel, one per middle node
    section2Positions: Point[];  // centers of middle icon boxes
    hubEntries: Point[];         // separate entry points on hub
    hubRightAnchor: Point;       // single exit on right side of hub
    section3Positions: Point[];  // centers of right icon boxes
};

type QuadPath = {
    id: string;
    points: [Point, Point, Point]; // quadratic bezier: [start, control, end]
    animate: boolean;
};

const FlowLines: React.FC<FlowLinesProps> = ({
    width,
    height,
    frame,
    durationInFrames,
    leftExits,
    section2Positions,
    hubEntries,
    hubRightAnchor,
    section3Positions,
}) => {
    const strokeColor = '#cbd5f5';
    const strokeWidth = 8;

    const paths: QuadPath[] = [];

    // --- Left panel -> section2 nodes (one curve per node, no shared trunk) ---
    leftExits.forEach((start, index) => {
        const target = section2Positions[index];
        const end: Point = { x: target.x - 40, y: target.y };
        const control: Point = {
            x: (start.x + end.x) / 2,
            y: start.y, // horizontal, then curve down/up
        };
        paths.push({
            id: `left-${index}`,
            points: [start, control, end],
            animate: true,
        });
    });

    // --- section2 nodes -> hub (separate curves, don't merge before logo) ---
    section2Positions.forEach((node, index) => {
        const start: Point = { x: node.x + 40, y: node.y };
        const end: Point = hubEntries[index];
        const control: Point = {
            x: (start.x + end.x) / 2,
            y: node.y,
        };
        paths.push({
            id: `mid-${index}`,
            points: [start, control, end],
            animate: true,
        });
    });

    // --- After logo: single main pipeline to the right side ---
    if (section3Positions.length > 0) {
        const last = section3Positions[section3Positions.length - 1];
        const pipelineEnd: Point = { x: last.x + 40, y: last.y };
        const pipelineControl: Point = {
            x: (hubRightAnchor.x + pipelineEnd.x) / 2,
            y: hubRightAnchor.y,
        };
        paths.push({
            id: 'right-main',
            points: [hubRightAnchor, pipelineControl, pipelineEnd],
            animate: true,
        });

        // Small vertical connectors from pipeline to each right card (no dots)
        section3Positions.forEach((p, index) => {
            const x = p.x - 40;
            const start: Point = { x, y: hubRightAnchor.y };
            const end: Point = { x, y: p.y };
            const control: Point = { x, y: (start.y + end.y) / 2 };
            paths.push({
                id: `right-connector-${index}`,
                points: [start, control, end],
                animate: false,
            });
        });
    }

    // --- Dot animation parameters (YOUR SETTINGS) ---
    const numDotsPerPath = 1;    // <= 2 per line (you asked for 1–2 max)
    const cycles = 3;            // 3 loops over the whole clip
    const cycleDurationFrames = Math.max(
        1,
        Math.floor(durationInFrames / cycles)
    );

    const localFrame = frame % cycleDurationFrames;
    const baseProgress = localFrame / cycleDurationFrames; // 0..1

    return (
        <svg
            width={width}
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            style={{ position: 'absolute', left: 0, top: 0 }}
        >
            {paths.map((path) => {
                const [p0, pc, p2] = path.points;

                const d = `M ${p0.x} ${p0.y} Q ${pc.x} ${pc.y} ${p2.x} ${p2.y}`;

                return (
                    <g key={path.id}>
                        {/* Static curved pipe */}
                        <path
                            d={d}
                            fill="none"
                            stroke={strokeColor}
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />

                        {/* Moving dots on this pipe (only if animate=true) */}
                        {path.animate &&
                            new Array(numDotsPerPath).fill(null).map((_, dotIndex) => {
                                // Randomize each path's animation using a pseudo-random offset based on path ID
                                const hashCode = path.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
                                const randomOffset = (hashCode % 100) / 100; // 0.0 to 0.99
                                const dotOffset = dotIndex / Math.max(1, numDotsPerPath);
                                const t = (baseProgress + dotOffset + randomOffset) % 1;
                                const { x, y } = getPointOnQuadratic(path.points, t);

                                return (
                                    <g key={`${path.id}-dot-${dotIndex}`}>
                                        {/* Outer circle */}
                                        <circle
                                            cx={x}
                                            cy={y}
                                            r={8}
                                            fill="#3b82f6"
                                            stroke="#93c5fd"
                                            strokeWidth={2}
                                        />
                                        {/* Arrow indicator */}
                                        <path
                                            d={`M ${x - 3} ${y} L ${x + 2} ${y - 2.5} L ${x + 2} ${y + 2.5} Z`}
                                            fill="#ffffff"
                                        />
                                    </g>
                                );
                            })}
                    </g>
                );
            })}
        </svg>
    );
};

// ----------------------------------------------------
// Helpers
// ----------------------------------------------------

function clampArray<T>(arr: T[], min: number, max: number): T[] {
    const trimmed = arr.slice(0, max);
    return trimmed;
}

function distributeVertically(
    count: number,
    x: number,
    topY: number,
    bottomY: number
): Point[] {
    if (count === 0) return [];
    if (count === 1) {
        return [{ x, y: (topY + bottomY) / 2 }];
    }
    const gap = (bottomY - topY) / (count - 1);
    return new Array(count).fill(null).map((_, i) => ({
        x,
        y: topY + i * gap,
    }));
}

function distributeHorizontally(
    count: number,
    startX: number,
    endX: number,
    y: number
): Point[] {
    if (count === 0) return [];
    if (count === 1) {
        return [{ x: (startX + endX) / 2, y }];
    }
    const gap = (endX - startX) / (count - 1);
    return new Array(count).fill(null).map((_, i) => ({
        x: startX + i * gap,
        y,
    }));
}

// Quadratic Bézier interpolation for a single curved segment
// points = [start, control, end], t in [0,1]
function getPointOnQuadratic(
    points: [Point, Point, Point],
    t: number
): Point {
    const [p0, p1, p2] = points;
    const u = 1 - t;

    return {
        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    };
}