import { MapView } from "@/components/MapView";
import { ThemeProvider } from "@/components/theme-provider";

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="bicicletar-theme">
      <MapView />
    </ThemeProvider>
  );
}

export default App;
