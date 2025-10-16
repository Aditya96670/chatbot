// App.jsx
import React from 'react';
import AppRoutes from './routes/AppRoutes';
import { UserProvider } from './context/user.context';
import SocketTest from './SocketTest'; // <- yeh naya component

const App = () => {
  return (
    <UserProvider>
      <AppRoutes />
      <SocketTest />  {/* Browser console me connect messages ke liye */}
    </UserProvider>
  );
};

export default App;
