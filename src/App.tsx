import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MapView } from "@/components/MapView";
import { ThemeProvider } from "@/components/theme-provider";

const queryClient = new QueryClient();

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="bicicletar-theme">
      <QueryClientProvider client={queryClient}>
        <MapView />
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
