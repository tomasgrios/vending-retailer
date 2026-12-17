/** Dibujo de una exhibidora con estantes, para cuando no hay foto de reposición. */
export function VendingPlaceholder({ className }: { className?: string }) {
    const shelves = [52, 102, 152, 202];
    return (
        <svg
            viewBox="0 0 180 260"
            role="img"
            aria-label="Vending sin foto"
            className={className}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            {/* Cuerpo, marquesina y patas */}
            <rect x="14" y="8" width="152" height="236" rx="10" className="fill-muted/40" />
            <rect x="26" y="18" width="128" height="14" rx="4" />
            <path d="M30 244v8M150 244v8" />
            {/* Puerta de vidrio */}
            <rect x="26" y="40" width="102" height="174" rx="6" />
            {shelves.map((y) => (
                <g key={y}>
                    <path d={`M26 ${y + 10}h102`} />
                    {[36, 58, 80, 102].map((x, i) =>
                        i % 2 === 0 ? (
                            // botella
                            <path
                                key={x}
                                d={`M${x + 4} ${y - 8}h6v5l3 5v18h-12v-18l3-5z`}
                                opacity="0.5"
                            />
                        ) : (
                            // lata
                            <rect key={x} x={x} y={y - 2} width="14" height="12" rx="3" opacity="0.5" />
                        ),
                    )}
                </g>
            ))}
            {/* Panel lateral */}
            <rect x="136" y="56" width="18" height="30" rx="3" />
            <path d="M141 98h8M141 108h8M141 118h8" />
            {/* Retiro */}
            <rect x="26" y="222" width="102" height="14" rx="4" />
        </svg>
    );
}
