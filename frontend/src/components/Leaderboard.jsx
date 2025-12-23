import { useState, useEffect } from 'react'

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchLeaderboard = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await fetch('/leaderboard')
      if (!response.ok) throw new Error('Failed to fetch leaderboard')
      const data = await response.json()
      setLeaderboard(data.leaderboard || [])
    } catch (err) {
      setError(err.message)
      console.error('Error fetching leaderboard:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
    // Refresh every 10 seconds
    const interval = setInterval(fetchLeaderboard, 10000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="w-full max-w-[500px] bg-white rounded-xl shadow-lg p-5">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-gray-800 m-0">Leaderboard</h2>
        <button 
          onClick={fetchLeaderboard} 
          className={`px-4 py-2 text-sm rounded-md cursor-pointer transition-colors ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="p-2.5 bg-red-50 text-red-700 rounded-md mb-2.5 text-center">
          {error}
        </div>
      )}

      {loading && leaderboard.length === 0 ? (
        <div className="text-center py-5 text-gray-600">Loading leaderboard...</div>
      ) : leaderboard.length === 0 ? (
        <div className="text-center py-5 text-gray-600">No players yet</div>
      ) : (
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-3 text-left font-semibold text-gray-800 border-b-2 border-gray-300">Rank</th>
              <th className="p-3 text-left font-semibold text-gray-800 border-b-2 border-gray-300">Username</th>
              <th className="p-3 text-left font-semibold text-gray-800 border-b-2 border-gray-300">Wins</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((player, index) => (
              <tr key={player.username} className="hover:bg-gray-50">
                <td className="p-3 border-b border-gray-200 font-semibold text-blue-500 w-[60px]">{index + 1}</td>
                <td className="p-3 border-b border-gray-200 font-medium">{player.username}</td>
                <td className="p-3 border-b border-gray-200 text-right text-green-500 font-semibold">{player.wins}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default Leaderboard

