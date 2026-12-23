import { useState, useMemo } from 'react';
import { IDish } from '~/types/IDish';

export const useDishesSearch = (dishesList: IDish[]) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFilter, setSearchFilter] = useState<'all' | 'name' | 'difficulty' | 'tags'>('all');

  // Filter dishes based on search criteria
  const filteredDishes = useMemo(() => {
    if (!searchTerm.trim()) {
      return dishesList;
    }

    const searchLower = searchTerm.toLowerCase();
    return dishesList.filter(dish => {
      switch (searchFilter) {
        case 'name':
          return dish.name.toLowerCase().includes(searchLower);
        case 'difficulty':
          return dish.difficulty?.toLowerCase().includes(searchLower);
        case 'tags':
          return dish.tags?.some(tag => tag.toLowerCase().includes(searchLower));
        case 'all':
        default:
          return (
            dish.name.toLowerCase().includes(searchLower) ||
            dish.difficulty?.toLowerCase().includes(searchLower) ||
            dish.tags?.some(tag => tag.toLowerCase().includes(searchLower)) ||
            dish.description?.toLowerCase().includes(searchLower)
          );
      }
    });
  }, [dishesList, searchTerm, searchFilter]);

  const clearSearch = () => {
    setSearchTerm('');
    setSearchFilter('all');
  };

  return {
    searchTerm,
    searchFilter,
    filteredDishes,
    setSearchTerm,
    setSearchFilter,
    clearSearch,
  };
};
