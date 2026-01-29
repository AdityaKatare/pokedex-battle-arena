# Pokedex Battle Arena

A modern, interactive Pokedex web application featuring a fully functional AI-Powered Battle Arena. Built with React and Vite, utilizing the PokeAPI for data and Google Gemini 2.5 for dynamic battle simulations.

## Features

- **Pokedex Search**: Real-time search for any Pokemon with official artwork and stats.
- **Battle Arena**: A 1v1 battle simulator where two Pokemon fight until one faints.
- **AI-Powered Engine**: Offloads battle logic (elemental advantages, move sets, commentary) to Gemini 2.5 Flash.
- **Dynamic UI**: 
  - Real-time HP bars.
  - Animated sprites (shake effects).
  - Live turn-by-turn battle commentary stream.
- **Responsive Design**: Polished, card-based aesthetics with type-specific styling.

## Tech Stack

- **Frontend**: React.js, CSS3 (Custom Properties)
- **Build Tool**: Vite
- **Data Source**: [PokeAPI](https://pokeapi.co/)
- **AI Model**: [Google Gemini 1.5/2.5 Flash](https://ai.google.dev/) via `@google/generative-ai`

## Getting Started

### Prerequisites
- Node.js installed.
- A Gemini API Key (Free from [Google AI Studio](https://aistudio.google.com/)).

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/AdityaKatare/pokedex-battle-arena.git
   cd pokedex-battle-arena
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser.

## How to Battle

1. Enter the name of Fighter 1 (e.g., Mewtwo).
2. Enter the name of Opponent (e.g., Lucario).
3. Paste your Gemini API Key in the input field.
4. Click START AI BATTLE.
5. Watch as the AI simulates a turn-based battle with commentary!

## License

This project is open source and available under the [MIT License](LICENSE).
