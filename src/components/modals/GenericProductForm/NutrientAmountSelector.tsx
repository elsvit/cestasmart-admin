import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Button,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';

import { asNutrientAmounts, NutrientAmounts } from '~/utils/nutrientAmounts';

interface NutrientOption {
  value: string;
  label: string;
}

interface NutrientRow {
  key: string;
  amount: string;
}

interface NutrientAmountSelectorProps {
  label: string;
  addLabel: string;
  amountLabel: string;
  getAmountLabel?: (key: string) => string;
  options: NutrientOption[];
  value: NutrientAmounts;
  onChange: (value: NutrientAmounts) => void;
}

const rowsFromValue = (value: NutrientAmounts): NutrientRow[] => {
  const amounts = asNutrientAmounts(value);
  if (!amounts) {
    return [];
  }

  return Object.entries(amounts).map(([key, amount]) => ({
    key,
    amount: amount == null ? '' : String(amount),
  }));
};

const valueFromRows = (rows: NutrientRow[]): NutrientAmounts => {
  const amounts: Record<string, number | null> = {};

  for (const row of rows) {
    if (!row.key) {
      continue;
    }
    if (row.amount.trim() === '') {
      amounts[row.key] = null;
      continue;
    }
    const amount = Number(row.amount);
    amounts[row.key] = Number.isFinite(amount) ? amount : null;
  }

  return Object.keys(amounts).length > 0 ? amounts : null;
};

export const NutrientAmountSelector: React.FC<NutrientAmountSelectorProps> = ({
  label,
  addLabel,
  amountLabel,
  getAmountLabel,
  options,
  value,
  onChange,
}) => {
  const [rows, setRows] = useState<NutrientRow[]>(() => rowsFromValue(value));
  const lastEmitted = useRef(JSON.stringify(asNutrientAmounts(value)));

  useEffect(() => {
    const serialized = JSON.stringify(asNutrientAmounts(value));
    if (serialized === lastEmitted.current) {
      return;
    }
    lastEmitted.current = serialized;
    setRows(rowsFromValue(value));
  }, [value]);

  const usedKeys = new Set(rows.map(row => row.key).filter(Boolean));
  const unusedOptions = options.filter(option => !usedKeys.has(option.value));

  const commit = (nextRows: NutrientRow[]) => {
    const nextValue = valueFromRows(nextRows);
    lastEmitted.current = JSON.stringify(asNutrientAmounts(nextValue));
    setRows(nextRows);
    onChange(nextValue);
  };

  const handleKeyChange = (index: number, key: string) => {
    commit(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, key } : row)));
  };

  const handleAmountChange = (index: number, amount: string) => {
    commit(rows.map((row, rowIndex) => (rowIndex === index ? { ...row, amount } : row)));
  };

  const handleRemove = (index: number) => {
    commit(rows.filter((_, rowIndex) => rowIndex !== index));
  };

  const handleAdd = () => {
    const nextKey = unusedOptions[0]?.value;
    if (!nextKey) {
      return;
    }
    commit([...rows, { key: nextKey, amount: '' }]);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Typography variant='subtitle2'>{label}</Typography>
      {rows.map((row, index) => {
        const availableOptions = options.filter(
          option => option.value === row.key || !usedKeys.has(option.value)
        );

        return (
          <Box
            key={`${row.key}-${index}`}
            sx={{ display: 'grid', gridTemplateColumns: '1fr 140px auto', gap: 1, alignItems: 'center' }}
          >
            <FormControl fullWidth size='small'>
              <InputLabel>{label}</InputLabel>
              <Select
                value={row.key}
                label={label}
                onChange={event => handleKeyChange(index, String(event.target.value))}
              >
                {availableOptions.map(option => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size='small'
              type='number'
              label={getAmountLabel?.(row.key) || amountLabel}
              value={row.amount}
              onChange={event => handleAmountChange(index, event.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 'any' } }}
            />
            <IconButton aria-label='remove' onClick={() => handleRemove(index)} size='small'>
              <DeleteIcon fontSize='small' />
            </IconButton>
          </Box>
        );
      })}
      <Button
        startIcon={<AddIcon />}
        onClick={handleAdd}
        disabled={unusedOptions.length === 0}
        sx={{ alignSelf: 'flex-start' }}
      >
        {addLabel}
      </Button>
    </Box>
  );
};
