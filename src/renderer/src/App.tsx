import { User } from '@prisma/client';
import { useEffect, useState } from 'react';

function App(): React.JSX.Element {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await window.electron.ipcRenderer.invoke('get-all-users');
        console.log(users);
        setUsers(users);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    
    fetchUsers();
  }, []);

  return (
    <div>
      {users.map((user) => (
        <div key={user.id}>{user.email}</div>
      ))}
    </div>
  )
}

export default App
