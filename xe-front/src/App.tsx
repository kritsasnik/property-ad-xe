import { PropertyForm } from './components/forms';

function App() {
  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-xl mx-auto bg-white rounded-lg shadow-md p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          New property classified
        </h1>
        <PropertyForm />
      </div>
    </div>
  );
}

export default App;
