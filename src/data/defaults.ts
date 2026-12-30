import { GuildData } from '../types';
export const initialData: GuildData = {
  friends: [
    { id: 'maya', name: 'Maya', initials: 'M', color: '#E8A5B7', upiId: '' },
    { id: 'ishaan', name: 'Ishaan', initials: 'I', color: '#8FC4AE', upiId: '' },
    { id: 'riya', name: 'Riya', initials: 'R', color: '#A996E9', upiId: '' },
    { id: 'dev', name: 'Dev', initials: 'D', color: '#E5B577', upiId: '' },
  ],
  groups: [
    { id: 'weekenders', name: 'The Weekenders', memberIds: ['maya', 'ishaan', 'riya'], emoji: '✳' },
    { id: 'flatmates', name: 'Flatmates', memberIds: ['ishaan', 'dev'], emoji: '⌂' },
  ],
  sessions: [], profile: { name: 'Arun', upiId: '' },
};
