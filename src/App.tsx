import { useState } from "react";
import { useGameStore } from "./lib/useGameStore";
import { Setup } from "./components/Setup";
import { Dashboard } from "./components/Dashboard";

export default function App() {
  const [state, setState] = useGameStore();
  
  if (!state.player) {
    return <Setup onStart={(player) => setState({ ...state, player })} />;
  }

  return <Dashboard state={state} setState={setState} />;
}
