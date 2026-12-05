function TankList({ tanks, selectedId, onSelect }) {
    if (tanks.length === 0) {
        return <p className="tank-empty">No tank found with that ID.</p>
    }

    return (
        <ul className="tank-list">
            {tanks.map((tank) => (
                <li key={tank.id}>
                    <button
                        type="button"
                        className={`tank-row ${tank.id === selectedId ? 'selected' : ''}`}
                        aria-pressed={tank.id === selectedId}
                        onClick={() => onSelect(tank.id)}
                    >
                        <span className="tank-id">{tank.id}</span>
                        <span>{tank.name}</span>
                        <span className="tank-place">{tank.location}</span>
                    </button>
                </li>
            ))}
        </ul>
    )
}

export default TankList