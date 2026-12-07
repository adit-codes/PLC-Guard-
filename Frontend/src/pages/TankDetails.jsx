import { useState } from 'react'
import { Search } from 'lucide-react'
import TankList from '../components/TankList'
import TankInfo from '../components/TankInfo'

function TankDetails({ tanks = [], onUpdateCode }) {
    const [search, setSearch] = useState('')
    const [selectedId, setSelectedId] = useState(tanks[0]?.id || '')

    const filteredTanks = tanks.filter((tank) => tank.id.includes(search.trim()))
    const selectedTank = tanks.find((tank) => tank.id === selectedId)

    async function updateCode(id, file) {
        const tank = tanks.find((item) => item.id === id)
        if (tank) await onUpdateCode(tank, file)
    }

    return (
        <div className="tank-details-page">
            <div className="dashboard-heading">
                <p>{filteredTanks.length} of {tanks.length} tanks shown</p>
            </div>

            <div className="tank-layout">
                <div className="tank-column">
                    <div className="tank-search-box">
                        <Search size={16} aria-hidden="true" />
                        <input
                            type="search"
                            className="tank-search"
                            placeholder="Search by ID"
                            aria-label="Search by tank ID"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <TankList
                        tanks={filteredTanks}
                        selectedId={selectedId}
                        onSelect={setSelectedId}
                    />
                </div>

                {selectedTank && (
                    <TankInfo key={selectedTank.id} tank={selectedTank} onUpdateCode={updateCode} />
                )}
            </div>
        </div>
    )
}

export default TankDetails
