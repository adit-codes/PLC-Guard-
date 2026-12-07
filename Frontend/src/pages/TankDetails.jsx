import { useState } from 'react'
import { Search } from 'lucide-react'
import TankList from '../components/TankList'
import TankInfo from '../components/TankInfo'
import { tanks as initialTanks } from '../data/tanks'

function TankDetails() {
    const [tanks, setTanks] = useState(initialTanks)
    const [search, setSearch] = useState('')
    const [selectedId, setSelectedId] = useState(initialTanks[0].id)

    const filteredTanks = tanks.filter((tank) => tank.id.includes(search.trim()))
    const selectedTank = tanks.find((tank) => tank.id === selectedId)

    function updateCode(id, fileName) {
        setTanks((current) =>
            current.map((tank) =>
                tank.id === id ? { ...tank, trustedCode: fileName } : tank
            )
        )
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