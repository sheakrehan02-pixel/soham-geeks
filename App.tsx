import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useState } from 'react';
import { HomeScreen } from './src/screens/HomeScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { ReadingsScreen } from './src/screens/ReadingsScreen';
import { TrendsScreen } from './src/screens/TrendsScreen';

type Tab = 'profile' | 'readings' | 'trends';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');

  const renderTabContent = () => {
    switch (activeTab) {
      case 'profile':
        return <ProfileScreen />;
      case 'readings':
        return <ReadingsScreen />;
      case 'trends':
        return <TrendsScreen />;
      default:
        return <ProfileScreen />;
    }
  };

  return (
    <HomeScreen activeTab={activeTab} onTabChange={setActiveTab}>
      {renderTabContent()}
    </HomeScreen>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AppContent />
    </SafeAreaProvider>
  );
}
