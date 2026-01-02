import { Route, Routes } from 'react-router-dom';
import { AppSidebar } from './components/AppSidebar';
import { Header } from './components/Header';
import { SidebarInset, SidebarProvider } from './components/ui/sidebar';
import { Toaster } from './components/ui/sonner';
import { Home } from './pages/Home';
import { Students } from './pages/Students';

function App(): React.JSX.Element {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/students" element={<Students />} />
        </Routes>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
