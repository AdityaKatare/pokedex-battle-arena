import { useState } from 'react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import './App.css';

// Reusable Pokemon Card Component with HP Bar
const PokemonCard = ({ data, isBattling, currentHp, maxHp, advantages, loading, error, onSearch, searchValue, setSearchValue, placeholder }) => {
  const hpPercentage = maxHp > 0 ? Math.max(0, (currentHp / maxHp) * 100) : 100;

  return (
    <div className={`pokedex-card ${isBattling ? 'battling' : ''}`}>
      <form onSubmit={onSearch} className="search-form">
        <input
          type="text"
          className="search-input"
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          placeholder={placeholder}
          disabled={isBattling}
        />
        <button type="submit" className="search-button" disabled={isBattling}>
          Search
        </button>
      </form>

      {loading && <div className="loading">Checking PokeAPI...</div>}
      {error && <div className="error">{error}</div>}

      {data && (
        <div className="pokemon-info">
          <div className="image-container">
            <img
              src={data.sprites.other['official-artwork'].front_default || data.sprites.front_default}
              alt={data.name}
              className={`pokemon-sprite ${isBattling ? 'shake' : ''}`}
            />
          </div>

          <h2 className="pokemon-name">
            {data.name.charAt(0).toUpperCase() + data.name.slice(1)}
          </h2>

          {maxHp > 0 && (
            <div className="battle-hp-container">
              <div className="battle-hp-bar">
                <div
                  className="battle-hp-fill"
                  style={{
                    width: `${hpPercentage}%`,
                    backgroundColor: hpPercentage < 25 ? '#ff5350' : hpPercentage < 50 ? '#f7d02c' : '#7ac74c'
                  }}
                ></div>
              </div>
              <span className="battle-hp-text">{Math.ceil(currentHp)} / {maxHp} HP</span>
            </div>
          )}

          <div className="types-container">
            {data.types.map((typeInfo) => (
              <span key={typeInfo.type.name} className={`type-badge ${typeInfo.type.name}`}>
                {typeInfo.type.name}
              </span>
            ))}
          </div>

          {!isBattling && advantages.length > 0 && (
            <div className="advantages-container">
              <h3>Strong Against</h3>
              <div className="types-container">
                {advantages.map((type) => (
                  <span key={type} className={`type-badge ${type}`}>
                    {type}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="stats-container">
            <h3>Base Stats</h3>
            {data.stats.map((stat) => (
              <div key={stat.stat.name} className="stat-row">
                <span className="stat-name">
                  {stat.stat.name.replace('-', ' ').toUpperCase()}
                </span>
                <div className="stat-bar-container">
                  <div
                    className="stat-bar-fill"
                    style={{ width: `${Math.min(stat.base_stat, 100)}%` }}
                  ></div>
                </div>
                <span className="stat-value">{stat.base_stat}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

function App() {
  // Player 1
  const [query1, setQuery1] = useState('');
  const [pokemon1, setPokemon1] = useState(null);
  const [advantages1, setAdvantages1] = useState([]);
  const [loading1, setLoading1] = useState(false);
  const [error1, setError1] = useState(null);

  // Player 2
  const [query2, setQuery2] = useState('');
  const [pokemon2, setPokemon2] = useState(null);
  const [advantages2, setAdvantages2] = useState([]);
  const [loading2, setLoading2] = useState(false);
  const [error2, setError2] = useState(null);

  // Battle State
  const [apiKey, setApiKey] = useState('');
  const [isBattling, setIsBattling] = useState(false);
  const [battleLog, setBattleLog] = useState([]);
  const [hp1, setHp1] = useState(0);
  const [hp2, setHp2] = useState(0);
  const [maxHp1, setMaxHp1] = useState(0);
  const [maxHp2, setMaxHp2] = useState(0);

  const fetchPokemonData = async (name, setPokemon, setAdvantages, setLoading, setError) => {
    if (!name) return;
    setLoading(true);
    setError(null);
    setPokemon(null);
    setAdvantages([]);
    setBattleLog([]);
    setIsBattling(false);

    try {
      const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`);
      if (!response.ok) throw new Error('Pokémon not found');

      const data = await response.json();

      // Fetch Advantages
      const typePromises = data.types.map(t => fetch(t.type.url).then(res => res.json()));
      const typeDetails = await Promise.all(typePromises);

      const strengths = new Set();
      typeDetails.forEach(type => {
        type.damage_relations.double_damage_to.forEach(d => strengths.add(d.name));
      });

      setAdvantages(Array.from(strengths));
      setPokemon(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getStat = (pokemon, statName) => {
    const stat = pokemon.stats.find(s => s.stat.name === statName);
    return stat ? stat.base_stat : 0;
  };

  const startGeminiBattle = async () => {
    if (!pokemon1 || !pokemon2 || !apiKey) return;

    setIsBattling(true);
    setBattleLog(['Generating battle simulation with Gemini...']);

    // Set initial HP (3x Base HP for durability)
    const startHp1 = getStat(pokemon1, 'hp') * 3;
    const startHp2 = getStat(pokemon2, 'hp') * 3;
    setMaxHp1(startHp1);
    setMaxHp2(startHp2);
    setHp1(startHp1);
    setHp2(startHp2);

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      // Using gemini-1.5-flash for speed and reasonably complex logic
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const prompt = `
        Simulate a turn-by-turn Pokémon battle between ${pokemon1.name} and ${pokemon2.name}.
        
        ${pokemon1.name} Stats:
        - HP: ${startHp1} (Scaled)
        - Type: ${pokemon1.types.map(t => t.type.name).join('/')}
        - Attack: ${getStat(pokemon1, 'attack')}
        - Defense: ${getStat(pokemon1, 'defense')}
        - Speed: ${getStat(pokemon1, 'speed')}

        ${pokemon2.name} Stats:
        - HP: ${startHp2} (Scaled)
        - Type: ${pokemon2.types.map(t => t.type.name).join('/')}
        - Attack: ${getStat(pokemon2, 'attack')}
        - Defense: ${getStat(pokemon2, 'defense')}
        - Speed: ${getStat(pokemon2, 'speed')}

        CRITICAL RULES:
        1. Consider ELEMENTAL ADVANTAGES (e.g., Water > Fire = 2x damage). This is the most important factor!
        2. Consider SPEED to determine who goes first each turn.
        3. The battle continues until one runs out of HP.
        4. Provide the output as a STRICT JSON ARRAY of turn objects.
        
        JSON Format per turn:
        {
          "turn": 1,
          "attacker": "${pokemon1.name}",
          "move": "Name of a relevant move",
          "commentary": "Description of the attack and its effectiveness (e.g. It's super effective!)",
          "damage": 45,
          "p1HpRemaining": 300,
          "p2HpRemaining": 255
        }

        Return JUST the JSON Array. No markdown formatting.
      `;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      let text = response.text();

      // Clean up markdown code blocks if present
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();

      let turns = [];
      try {
        turns = JSON.parse(text);
      } catch (e) {
        throw new Error("Failed to parse Gemini response as JSON. Please try again.");
      }

      // Playback the battle
      let logHistory = [];

      for (const turn of turns) {
        // Wait 1.5s between turns
        await new Promise(r => setTimeout(r, 1500));

        // Update HP
        setHp1(turn.p1HpRemaining);
        setHp2(turn.p2HpRemaining);

        // Update Log
        const entry = `Turn ${turn.turn}: ${turn.attacker} uses ${turn.move}! ${turn.commentary} (-${turn.damage} HP)`;
        logHistory.push(entry);
        setBattleLog([...logHistory]);

        // Check for knockout (although Gemini manages this, update UI state visually to 0 if needed)
        if (turn.p1HpRemaining <= 0 || turn.p2HpRemaining <= 0) break;
      }

      // Declare winner
      const lastTurn = turns[turns.length - 1];
      const winner = lastTurn.p1HpRemaining > 0 ? pokemon1.name : pokemon2.name;
      setBattleLog(prev => [...prev, `🏆 ${winner.toUpperCase()} WINS!`]);
      setIsBattling(false); // Enable buttons again

    } catch (err) {
      console.error(err);
      setBattleLog(prev => [...prev, "Error: " + err.message]);
      setIsBattling(false);
    }
  };

  return (
    <div className="app-container">
      <h1 className="title">Pokédex Battle Arena (AI)</h1>

      <div className="battle-controls">
        <input
          type="password"
          placeholder="Paste Gemini API Key..."
          className="api-key-input"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <button
          className="battle-button"
          onClick={startGeminiBattle}
          disabled={!pokemon1 || !pokemon2 || !apiKey || isBattling}
        >
          {isBattling ? 'Asking Gemini...' : 'START AI BATTLE'}
        </button>
      </div>

      <div className="battle-arena">
        <PokemonCard
          data={pokemon1}
          isBattling={isBattling}
          currentHp={hp1}
          maxHp={maxHp1}
          advantages={advantages1}
          loading={loading1}
          error={error1}
          searchValue={query1}
          setSearchValue={setQuery1}
          onSearch={(e) => { e.preventDefault(); fetchPokemonData(query1, setPokemon1, setAdvantages1, setLoading1, setError1); }}
          placeholder="Enter Fighter 1..."
        />

        {/* Battle Log */}
        <div className="battle-log-container">
          <h3>Battle Log</h3>
          <div className="log-entries">
            {battleLog.map((entry, index) => (
              <div key={index} className="log-entry">
                {entry}
              </div>
            ))}
            {battleLog.length === 0 && <div className="log-placeholder">Ready to simulate...</div>}
          </div>
        </div>

        <PokemonCard
          data={pokemon2}
          isBattling={isBattling}
          currentHp={hp2}
          maxHp={maxHp2}
          advantages={advantages2}
          loading={loading2}
          error={error2}
          searchValue={query2}
          setSearchValue={setQuery2}
          onSearch={(e) => { e.preventDefault(); fetchPokemonData(query2, setPokemon2, setAdvantages2, setLoading2, setError2); }}
          placeholder="Enter Opponent..."
        />
      </div>
    </div>
  );
}

export default App;
