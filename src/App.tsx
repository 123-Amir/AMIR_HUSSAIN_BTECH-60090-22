import Sidebar from './components/Sidebar';
import Board from './components/Board';
import AuthBar from './components/AuthBar';

export default function App() {
  return (
    <div className="flex min-h-screen bg-gray-100 flex-col">
      <AuthBar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 flex flex-col">
          <Board />
        </main>
      </div>
    </div>
  );
}

