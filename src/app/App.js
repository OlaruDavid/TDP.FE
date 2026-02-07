import Router from "./router";
import { ThemeModeProvider } from "../components/ThemeContext";

function App() {
  return (
    <ThemeModeProvider>
      <Router />;
    </ThemeModeProvider>
  );
}

export default App;
