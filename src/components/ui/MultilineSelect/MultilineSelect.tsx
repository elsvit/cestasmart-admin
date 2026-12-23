import React from 'react';
import { Autocomplete, TextField, Chip, Box } from '@mui/material';

export interface MultilineSelectOption {
  id: string;
  name: string;
}

export interface MultilineSelectProps {
  options: MultilineSelectOption[];
  value: string | string[];
  onChange: (value: string | string[]) => void;
  label: string;
  placeholder?: string;
  multiple?: boolean;
  disabled?: boolean;
  error?: boolean;
  helperText?: string;
  size?: 'small' | 'medium';
}

export const MultilineSelect: React.FC<MultilineSelectProps> = ({
  options,
  value,
  onChange,
  label,
  placeholder,
  multiple = false,
  disabled = false,
  error = false,
  helperText,
  size = 'medium',
}) => {
  const handleChange = (event: any, newValue: any) => {
    if (multiple) {
      // newValue is an array of option objects, extract the ids
      const selectedIds = Array.isArray(newValue) ? newValue.map(option => option.id) : [];
      onChange(selectedIds);
    } else {
      // newValue is a single option object or null
      onChange(newValue?.id || '');
    }
  };

  const getSelectedValue = () => {
    if (multiple) {
      return options.filter(option => (Array.isArray(value) ? value.includes(option.id) : false));
    } else {
      return options.find(option => option.id === value) || null;
    }
  };

  return (
    <Autocomplete
      multiple={multiple}
      disableCloseOnSelect={multiple}
      options={options}
      getOptionLabel={option => option.name}
      value={getSelectedValue()}
      onChange={handleChange}
      disabled={disabled}
      size={size}
      renderInput={params => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          error={error}
          helperText={helperText}
        />
      )}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => (
          <Chip label={option.name} {...getTagProps({ index })} size='small' />
        ))
      }
      renderOption={(props, option) => (
        <Box component='li' {...props}>
          {option.name}
        </Box>
      )}
    />
  );
};

export default MultilineSelect;
