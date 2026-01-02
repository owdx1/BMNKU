import { User } from '@prisma/client';
import { useEffect, useState } from 'react';
import { Button } from '../components/ui/button';
import { toast } from 'sonner';

export function Home() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const users = await window.electron.ipcRenderer.invoke('get-all-users');
        setUsers(users);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };
    
    fetchUsers();
  }, []);

  return (
    <div className='container mx-auto p-4'>
      <div className="mb-6">
        <h1 className="text-2xl font-light tracking-wide">Home</h1>
      </div>
      <div className="space-y-2">
        {users.map((user) => (
          <div key={user.id} className="p-2 border rounded">
            {user.email}
          </div>
        ))}
      </div>
      <Button variant='destructive' onClick={() => toast.success('Hello, world!')} className='mt-4'>
        Test Toast
      </Button>
    </div>
  );
}


