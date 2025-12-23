import { useState } from 'react'

function LandingScreen({ onFindMatch }) {
  const [username, setUsername] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (username.trim()) {
      onFindMatch(username.trim())
    }
  }

  return (
    <div className="w-full flex justify-center items-center min-h-[400px]">
      <div className="bg-white p-10 rounded-xl shadow-lg text-center min-w-[300px]">
        <h1 className="text-5xl text-gray-800 mb-2.5">Connect 4</h1>
        <p className="text-lg text-gray-600 mb-8">Multiplayer Game</p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="px-4 py-3 text-base border-2 border-gray-300 rounded-md outline-none transition-colors focus:border-green-500"
            maxLength={20}
            required
          />
          <button 
            type="submit" 
            className="px-6 py-3 text-base bg-blue-500 text-white rounded-md cursor-pointer transition-colors font-semibold hover:bg-blue-600 active:scale-[0.98]"
          >
            Find Match
          </button>
        </form>
      </div>
    </div>
  )
}

export default LandingScreen

