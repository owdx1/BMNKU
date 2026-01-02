import { Routes, Route } from 'react-router-dom';
import { Toaster } from './components/ui/sonner';
import { AppSidebar } from './components/AppSidebar';
import { Header } from './components/Header';
import { Home } from './pages/Home';
import { SignIn } from './pages/SignIn';
import { SignUp } from './pages/SignUp';
import { SidebarInset, SidebarProvider } from './components/ui/sidebar';

function App(): React.JSX.Element {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar />
      <SidebarInset>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
        </Routes>
        <Toaster />
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
