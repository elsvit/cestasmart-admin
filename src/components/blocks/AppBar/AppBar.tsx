import AppBarMUI from '@mui/material/AppBar';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import cn from 'classnames';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';

import { SettingsIcon, ArrowRightIcon } from '~/assets/icons';
import { ROUTES } from '~/constants';
import './appBar.scss';

interface IOwnProps {
  isDrawerOpen?: boolean;
  toggleDrawerOpen?: () => void;
  className?: string;
}

type AppBarProps = IOwnProps;

export const AppBar = ({
  isDrawerOpen = false,
  toggleDrawerOpen,
  className,
}: AppBarProps): React.JSX.Element => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const onSettings = () => {
    navigate(ROUTES.SETTINGS);
  };

  return (
    <AppBarMUI position='fixed' className={cn('app-bar', className)}>
      <Toolbar disableGutters={true} className='app-bar-toolbar'>
        <IconButton
          color='inherit'
          aria-label='Open drawer'
          onClick={toggleDrawerOpen}
          className={cn('drawer-menu-button', { hide: isDrawerOpen })}
        >
          <ArrowRightIcon />
        </IconButton>
        <Typography variant='h6' noWrap className='drawer-title'>
          CestaSmart Admin
        </Typography>
        <div className='app-bar-right'>
          <SettingsIcon onClick={onSettings} className={'app-bar-btn'} />
        </div>
      </Toolbar>
    </AppBarMUI>
  );
};
