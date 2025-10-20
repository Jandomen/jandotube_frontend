import React from "react";
import MediaDownloader from "./components/MediaDownloader";
import "./styles/glow.css";
import "./tailwind.css";

function App() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-950 text-white">
      <header className="bg-indigo-900 shadow-md py-4">
        <h1 className="text-4xl font-bold text-center text-indigo-300">⚡ JandoTube</h1>
        <p className="text-center text-gray-300 mt-1">Descarga videos y audio fácilmente</p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center p-6">
        <MediaDownloader />
      </main>

   
      <footer className="bg-indigo-900 shadow-inner py-4 mt-auto text-center text-gray-400">
        © {new Date().getFullYear()} JandoTube. Todos los derechos reservados.
      </footer>
    </div>
  );
}

export default App;
